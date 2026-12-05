import { getAddressById, validateAddress } from "./addressService.js";
import { getSelectedCartItems, removePurchasedItems } from "./cartService.js";
import {
  calculateCheckoutPricing,
  clearCheckoutState,
  getPaymentMethod,
  getShippingMethod,
} from "./checkoutService.js";
import { decrementStock, getAvailableStock, getProductById, resolveVariant } from "./productService.js";
import { readStorage, writeStorage } from "../utils/storage.js";
import { markVoucherUsed, validateVoucher } from "./voucherService.js";

const ORDERS_KEY = "trendora_orders";

export const ORDER_TIMELINE_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
};

export function getOrders() {
  const list = readStorage(ORDERS_KEY, []);
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function getOrderById(idOrNumber) {
  if (!idOrNumber) return null;
  return (
    getOrders().find(
      (o) => o._id === idOrNumber || o.orderNumber.toLowerCase() === String(idOrNumber).toLowerCase()
    ) || null
  );
}

function nextOrderNumber(existingOrders, now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const seq = String(existingOrders.length + 1).padStart(4, "0");
  return `TRD-${y}${m}${d}-${seq}`;
}

export function validateOrderPlacement({ addressId, shippingMethod, paymentMethod, voucherCode }) {
  const errors = [];
  const selectedItems = getSelectedCartItems();

  if (!selectedItems.length) {
    errors.push("Please select at least one item in your cart before placing an order.");
  }

  const address = addressId ? getAddressById(addressId) : null;
  if (!address) {
    errors.push("Please select or add a delivery address.");
  } else {
    const addrCheck = validateAddress(address);
    if (!addrCheck.valid) errors.push(...addrCheck.errors);
  }

  if (!shippingMethod || !getShippingMethod(shippingMethod)) {
    errors.push("Please select a shipping method.");
  }

  if (!paymentMethod || !getPaymentMethod(paymentMethod)) {
    errors.push("Please select a payment method.");
  }

  // Re-verify variant existence and live stock
  for (const item of selectedItems) {
    const product = getProductById(item.productId);
    if (!product) {
      errors.push(`${item.name} is no longer available.`);
      continue;
    }
    if (item.variantId && Array.isArray(product.variants)) {
      const variant = resolveVariant(product, item.variantId);
      if (!variant || variant.id !== item.variantId) {
        errors.push(`Selected variant for ${item.name} is no longer available.`);
        continue;
      }
    }
    const available = getAvailableStock(product, item.variantId);
    if (item.qty > available) {
      errors.push(`Only ${available} unit(s) of ${item.name} available in stock.`);
    }
  }

  const pricing = calculateCheckoutPricing(selectedItems, shippingMethod, voucherCode);
  if (voucherCode) {
    const voucherCheck = validateVoucher(
      voucherCode,
      pricing.merchandiseSubtotal,
      pricing.shippingFee,
      selectedItems.some((i) => i.hasDiscount)
    );
    if (!voucherCheck.valid) {
      errors.push(voucherCheck.reason);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    selectedItems,
    address,
    pricing,
  };
}

export function placeOrder({ addressId, shippingMethod, paymentMethod, voucherCode }) {
  const validation = validateOrderPlacement({
    addressId,
    shippingMethod,
    paymentMethod,
    voucherCode,
  });

  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const now = new Date();
  const existingOrders = readStorage(ORDERS_KEY, []);
  const orderId = `ord_${String(existingOrders.length + 1).padStart(3, "0")}_${now.getTime().toString(36)}`;
  const orderNumber = nextOrderNumber(existingOrders, now);

  const order = {
    _id: orderId,
    orderNumber,
    createdAt: now.toISOString(),
    status: "pending",
    items: validation.selectedItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      name: item.name,
      brand: item.brand,
      image: item.image,
      attributes: { ...item.attributes },
      unitPrice: item.unitPrice,
      originalPrice: item.originalPrice,
      discountPercent: item.discountPercent,
      quantity: item.qty,
      subtotal: item.unitPrice * item.qty,
    })),
    address: {
      recipient: validation.address.recipient,
      contactNumber: validation.address.contactNumber,
      houseNumber: validation.address.houseNumber,
      street: validation.address.street,
      barangay: validation.address.barangay,
      city: validation.address.city,
      province: validation.address.province,
      postalCode: validation.address.postalCode,
      country: validation.address.country,
    },
    shipping: {
      method: validation.pricing.shippingMethod.id,
      label: validation.pricing.shippingMethod.name,
      eta: validation.pricing.shippingMethod.eta,
      fee: validation.pricing.shippingFee,
    },
    payment: {
      method: paymentMethod,
      label: getPaymentMethod(paymentMethod).name,
      status: "unpaid",
    },
    voucher: validation.pricing.voucherCode
      ? {
          code: validation.pricing.voucherCode,
          discount: validation.pricing.voucherDiscount,
        }
      : null,
    pricing: {
      subtotal: validation.pricing.merchandiseSubtotal,
      shippingFee: validation.pricing.shippingFee,
      discount: validation.pricing.voucherDiscount,
      promoSavings: validation.pricing.promoSavings,
      total: validation.pricing.finalTotal,
    },
  };

  writeStorage(ORDERS_KEY, [...existingOrders, order]);
  decrementStock(order.items);
  if (order.voucher?.code) {
    markVoucherUsed(order.voucher.code);
  }
  removePurchasedItems(validation.selectedItems.map((i) => i.key));
  clearCheckoutState();

  return { ok: true, order };
}

export function canCancelOrder(order) {
  return Boolean(order && !["delivered", "cancelled", "failed"].includes(order.status));
}

export function cancelOrder(orderId) {
  const list = readStorage(ORDERS_KEY, []);
  const index = list.findIndex((o) => o._id === orderId || o.orderNumber === orderId);
  if (index < 0) return { ok: false, error: "Order not found." };

  if (!canCancelOrder(list[index])) {
    return { ok: false, error: "This order can no longer be cancelled." };
  }

  list[index] = {
    ...list[index],
    status: "cancelled",
  };
  writeStorage(ORDERS_KEY, list);
  return { ok: true, order: list[index] };
}
