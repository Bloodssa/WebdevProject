import { readStorage, writeStorage } from "../utils/storage.js";
import {
  getAvailableStock,
  getProductById,
  getProducts,
  resolveVariant,
  stockKey,
} from "./productService.js";

const PRODUCTS_KEY = "trendora_products";
const STOCK_KEY = "trendora_stock";

export const LOW_STOCK_THRESHOLD = 5;

export function getStockStatus(qty, threshold = LOW_STOCK_THRESHOLD) {
  const n = Number(qty) || 0;
  if (n <= 0) return { key: "out_of_stock", label: "Out of Stock" };
  if (n <= threshold) return { key: "low_stock", label: "Low Stock" };
  return { key: "in_stock", label: "In Stock" };
}

export function getInventoryItems(threshold = LOW_STOCK_THRESHOLD) {
  const products = getProducts({ includeInactive: true });
  const rows = [];

  for (const p of products) {
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      for (const v of p.variants) {
        rows.push({
          productId: p.id,
          variantId: v.id,
          name: p.name,
          variantLabel: Object.values(v.attributes || {}).join(" / "),
          sku: `${p.sku}-${v.id.replace("var_", "").toUpperCase()}`,
          category: p.category,
          image: p.image,
          stock: v.stock,
          productStatus: p.status,
          stockStatus: getStockStatus(v.stock, threshold),
        });
      }
    } else {
      rows.push({
        productId: p.id,
        variantId: null,
        name: p.name,
        variantLabel: "",
        sku: p.sku,
        category: p.category,
        image: p.image,
        stock: p.stock,
        productStatus: p.status,
        stockStatus: getStockStatus(p.stock, threshold),
      });
    }
  }

  return rows;
}

function setProductAndVariantStock(productId, variantId, nextQty) {
  const cleanQty = Math.max(0, Math.floor(Number(nextQty) || 0));
  const overrides = readStorage(STOCK_KEY, {});
  const safeOverrides = overrides && typeof overrides === "object" ? { ...overrides } : {};
  const products = getProducts({ includeInactive: true });

  const nextProducts = products.map((p) => {
    if (p.id !== Number(productId)) return p;

    if (variantId && Array.isArray(p.variants)) {
      const nextVariants = p.variants.map((v) =>
        v.id === variantId ? { ...v, stock: cleanQty } : v
      );
      const totalStock = nextVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
      safeOverrides[stockKey(p.id, variantId)] = cleanQty;
      safeOverrides[stockKey(p.id)] = totalStock;
      return { ...p, variants: nextVariants, stock: totalStock, updatedAt: new Date().toISOString() };
    }

    safeOverrides[stockKey(p.id)] = cleanQty;
    return { ...p, stock: cleanQty, updatedAt: new Date().toISOString() };
  });

  writeStorage(STOCK_KEY, safeOverrides);
  writeStorage(PRODUCTS_KEY, nextProducts);
}

export function adjustStock(productId, variantId, { mode = "set", value = 0 } = {}) {
  const product = getProductById(productId);
  if (!product) return { ok: false, error: "Product not found." };

  const num = Number(value);
  if (!Number.isFinite(num)) return { ok: false, error: "Invalid stock quantity." };

  const current = getAvailableStock(
    { ...product, status: "active" },
    variantId
  );

  const nextQty = mode === "delta" ? current + num : num;
  if (nextQty < 0) {
    return { ok: false, error: "Stock cannot become negative." };
  }

  setProductAndVariantStock(productId, variantId, nextQty);
  return { ok: true, stock: Math.floor(nextQty) };
}

/**
 * Validates all items atomically before deducting any stock.
 */
export function validateStockForItems(items = []) {
  const errors = [];

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product || product.status === "inactive") {
      errors.push(`${item.name} is currently unavailable.`);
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
    const requested = Number(item.qty ?? item.quantity) || 0;
    if (requested <= 0) {
      errors.push(`Invalid quantity for ${item.name}.`);
    } else if (requested > available) {
      errors.push(
        `Insufficient stock for ${item.name}: requested ${requested}, only ${available} available.`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

export function deductStockForOrder(orderItems = []) {
  const check = validateStockForItems(orderItems);
  if (!check.valid) return { ok: false, errors: check.errors };

  for (const item of orderItems) {
    const product = getProductById(item.productId);
    const current = getAvailableStock(product, item.variantId);
    const qty = Number(item.quantity ?? item.qty) || 0;
    setProductAndVariantStock(item.productId, item.variantId, current - qty);
  }

  return { ok: true };
}

export function restoreStockForOrder(order) {
  if (!order || order.stockRestored) {
    return { ok: false, alreadyRestored: true };
  }

  for (const item of order.items || []) {
    const product = getProductById(item.productId);
    if (!product) continue;
    const current =
      item.variantId && Array.isArray(product.variants)
        ? resolveVariant(product, item.variantId)?.stock ?? 0
        : product.stock;
    setProductAndVariantStock(item.productId, item.variantId, current + (Number(item.quantity) || 0));
  }

  return { ok: true };
}
