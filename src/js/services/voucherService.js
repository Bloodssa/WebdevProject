import { mockVouchers } from "../mocks/vouchers.js";
import { readStorage, writeStorage } from "../utils/storage.js";

const VOUCHER_USAGE_KEY = "trendora_vouchers";

export function getUsedVoucherCodes() {
  const data = readStorage(VOUCHER_USAGE_KEY, []);
  return Array.isArray(data) ? data : [];
}

export function markVoucherUsed(code) {
  if (!code) return;
  const upper = String(code).trim().toUpperCase();
  const voucher = mockVouchers.find((v) => v.code === upper);
  if (!voucher || !voucher.singleUse) return;

  const used = getUsedVoucherCodes();
  if (!used.includes(upper)) {
    used.push(upper);
    writeStorage(VOUCHER_USAGE_KEY, used);
  }
}

export function validateVoucher(rawCode, subtotal, shippingFee = 0, hasPromoItems = false, now = new Date()) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) {
    return { valid: false, discount: 0, reason: "Please enter a voucher code." };
  }

  const voucher = mockVouchers.find((v) => v.code === code);
  if (!voucher) {
    return { valid: false, discount: 0, reason: `Voucher "${code}" does not exist.` };
  }

  const endMs = Date.parse(voucher.expiresAt);
  if (Number.isFinite(endMs) && now.getTime() > endMs) {
    return { valid: false, discount: 0, reason: `Voucher "${code}" has expired.` };
  }

  if (voucher.singleUse && getUsedVoucherCodes().includes(code)) {
    return { valid: false, discount: 0, reason: `Voucher "${code}" has already been used.` };
  }

  if (!voucher.combinableWithPromos && hasPromoItems) {
    return {
      valid: false,
      discount: 0,
      reason: `Voucher "${code}" cannot be combined with discounted items.`,
    };
  }

  if (subtotal < voucher.minOrder) {
    return {
      valid: false,
      discount: 0,
      reason: `Minimum order of ₱${voucher.minOrder.toLocaleString("en-PH")} is required for ${code}.`,
    };
  }

  let discount = 0;
  if (voucher.type === "percentage") {
    discount = Math.round((subtotal * voucher.value) / 100);
    if (voucher.maxDiscount !== null && voucher.maxDiscount !== undefined) {
      discount = Math.min(discount, voucher.maxDiscount);
    }
  } else if (voucher.type === "fixed") {
    discount = Math.min(subtotal, voucher.value);
  } else if (voucher.type === "free_shipping") {
    discount = Math.max(0, shippingFee);
  }

  return {
    valid: true,
    voucher,
    discount,
    reason: "",
  };
}
