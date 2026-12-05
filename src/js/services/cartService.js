import { getProductPricing } from "../utils/promotions.js";
import { getAvailableStock, getProductById, resolveVariant } from "./productService.js";
import { readStorage, removeStorage, writeStorage } from "../utils/storage.js";

const CART_KEY = "trendora_cart";
const LEGACY_CART_KEY = "trendora-cart";

function serializeAttrs(attributes = {}) {
  return Object.keys(attributes)
    .sort()
    .map((k) => `${k}:${attributes[k]}`)
    .join("|");
}

export function makeCartItemKey(productId, variantId = null, attributes = {}) {
  const suffix = variantId || serializeAttrs(attributes) || "default";
  return `${productId}::${suffix}`;
}

function normalizeLegacyItems(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((entry) => entry && (entry.productId || entry.id))
    .map((entry) => {
      const productId = Number(entry.productId || entry.id);
      const product = getProductById(productId);
      const variant = resolveVariant(product, entry.variantId, entry.attributes);
      const variantId = variant ? variant.id : entry.variantId || null;
      const attributes = variant ? { ...variant.attributes } : entry.attributes || {};
      const qty = Math.max(1, Number(entry.qty) || 1);

      return {
        key: entry.key || makeCartItemKey(productId, variantId, attributes),
        productId,
        variantId,
        attributes,
        qty,
        selected: entry.selected !== undefined ? Boolean(entry.selected) : true,
      };
    });
}

export function getCart() {
  const current = readStorage(CART_KEY, null);
  if (Array.isArray(current)) return current;

  // Safe one-time migration from legacy `trendora-cart`
  const legacy = readStorage(LEGACY_CART_KEY, null);
  if (Array.isArray(legacy) && legacy.length) {
    const migrated = normalizeLegacyItems(legacy);
    writeStorage(CART_KEY, migrated);
    removeStorage(LEGACY_CART_KEY);
    return migrated;
  }

  return [];
}

function saveCart(cart) {
  writeStorage(CART_KEY, cart);
  updateCartCount();
}

export function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
  if (typeof document === "undefined") return;
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
}

export function addToCart(productId, qty = 1, { variantId = null, attributes = null, selected = true } = {}) {
  const product = getProductById(productId);
  if (!product) return { ok: false, error: "Product not found." };

  const variant = resolveVariant(product, variantId, attributes);
  const resolvedVariantId = variant ? variant.id : null;
  const resolvedAttrs = variant ? { ...variant.attributes } : attributes ? { ...attributes } : {};
  const available = getAvailableStock(product, resolvedVariantId);

  if (available <= 0) {
    return { ok: false, error: "This item is currently out of stock." };
  }

  const cart = getCart();
  const key = makeCartItemKey(product.id, resolvedVariantId, resolvedAttrs);
  const existing = cart.find((i) => i.key === key);
  const addQty = Math.max(1, Number(qty) || 1);

  if (existing) {
    existing.qty = Math.min(available, existing.qty + addQty);
    if (selected) existing.selected = true;
  } else {
    cart.push({
      key,
      productId: product.id,
      variantId: resolvedVariantId,
      attributes: resolvedAttrs,
      qty: Math.min(available, addQty),
      selected: Boolean(selected),
    });
  }

  saveCart(cart);
  return { ok: true, key };
}

export function updateCartQty(itemKey, nextQty) {
  const cart = getCart();
  const item = cart.find((i) => i.key === itemKey);
  if (!item) return { ok: false, error: "Cart item not found." };

  const product = getProductById(item.productId);
  const available = getAvailableStock(product, item.variantId);
  if (available <= 0) return { ok: false, error: "Item is out of stock." };

  const clamped = Math.min(Math.max(1, Number(nextQty) || 1), available);
  item.qty = clamped;
  saveCart(cart);
  return { ok: true, qty: clamped };
}

export function removeCartItem(itemKey) {
  const next = getCart().filter((i) => i.key !== itemKey);
  saveCart(next);
}

export function toggleCartItem(itemKey, selected) {
  const cart = getCart();
  const item = cart.find((i) => i.key === itemKey);
  if (!item) return;
  item.selected = Boolean(selected);
  saveCart(cart);
}

export function toggleSelectAll(selected) {
  const cart = getCart().map((item) => {
    const product = getProductById(item.productId);
    const available = getAvailableStock(product, item.variantId);
    return {
      ...item,
      selected: available > 0 ? Boolean(selected) : false,
    };
  });
  saveCart(cart);
}

export function removePurchasedItems(itemKeys = []) {
  const keySet = new Set(itemKeys);
  const remaining = getCart().filter((item) => !keySet.has(item.key));
  saveCart(remaining);
}

/**
 * Enriches raw cart entries with live product pricing, variant details, stock, and subtotal.
 */
export function getCartWithDetails(now = new Date()) {
  return getCart()
    .map((entry) => {
      const product = getProductById(entry.productId);
      if (!product) return null;

      const variant = resolveVariant(product, entry.variantId, entry.attributes);
      const availableStock = getAvailableStock(product, variant?.id || entry.variantId);
      const pricing = getProductPricing(product, now);
      const qty = availableStock > 0 ? Math.min(Math.max(1, entry.qty), availableStock) : 0;

      return {
        key: entry.key,
        productId: product.id,
        variantId: variant?.id || entry.variantId || null,
        name: product.name,
        brand: product.brand || "",
        category: product.category,
        image: product.image,
        attributes: variant?.attributes || entry.attributes || {},
        unitPrice: pricing.currentPrice,
        originalPrice: pricing.originalPrice,
        discountPercent: pricing.discountPercent,
        hasDiscount: pricing.hasDiscount,
        qty,
        availableStock,
        outOfStock: availableStock <= 0,
        lowStock: availableStock > 0 && availableStock <= 5,
        subtotal: pricing.currentPrice * qty,
        selected: Boolean(entry.selected) && availableStock > 0,
      };
    })
    .filter(Boolean);
}

export function getSelectedCartItems(now = new Date()) {
  return getCartWithDetails(now).filter((item) => item.selected && !item.outOfStock && item.qty > 0);
}
