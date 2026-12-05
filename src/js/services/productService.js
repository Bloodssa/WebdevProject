import { products as baseProducts } from "../mocks/products.js";
import { readStorage, writeStorage } from "../utils/storage.js";

const STOCK_KEY = "trendora_stock";

function getStockOverrides() {
  const data = readStorage(STOCK_KEY, {});
  return data && typeof data === "object" ? data : {};
}

const stockKey = (productId, variantId) =>
  variantId ? `${productId}::${variantId}` : String(productId);

export function getProducts() {
  const overrides = getStockOverrides();
  return baseProducts.map((p) => {
    const productStock =
      typeof overrides[stockKey(p.id)] === "number" ? overrides[stockKey(p.id)] : p.stock;

    const variants = Array.isArray(p.variants)
      ? p.variants.map((v) => ({
          ...v,
          stock:
            typeof overrides[stockKey(p.id, v.id)] === "number"
              ? overrides[stockKey(p.id, v.id)]
              : v.stock,
        }))
      : null;

    return {
      ...p,
      stock: productStock,
      ...(variants ? { variants } : {}),
    };
  });
}

export function getProductById(id) {
  const numId = Number(id);
  return getProducts().find((p) => p.id === numId) || null;
}

export function resolveVariant(product, variantId = null, attributes = null) {
  if (!product) return null;
  if (!Array.isArray(product.variants) || !product.variants.length) return null;

  if (variantId) {
    const byId = product.variants.find((v) => v.id === variantId);
    if (byId) return byId;
  }

  if (attributes && typeof attributes === "object") {
    const entries = Object.entries(attributes);
    const byAttrs = product.variants.find((v) =>
      entries.every(([k, val]) => v.attributes?.[k] === val)
    );
    if (byAttrs) return byAttrs;
  }

  return product.variants[0];
}

export function getAvailableStock(product, variantId = null) {
  if (!product) return 0;
  if (Array.isArray(product.variants) && product.variants.length) {
    const variant = resolveVariant(product, variantId);
    return variant ? Math.max(0, Number(variant.stock) || 0) : 0;
  }
  return Math.max(0, Number(product.stock) || 0);
}

export function decrementStock(orderItems = []) {
  const overrides = getStockOverrides();

  for (const item of orderItems) {
    const product = getProductById(item.productId);
    if (!product) continue;

    if (item.variantId && Array.isArray(product.variants)) {
      const variant = product.variants.find((v) => v.id === item.variantId);
      if (variant) {
        overrides[stockKey(product.id, variant.id)] = Math.max(0, variant.stock - item.quantity);
      }
      const totalVariantStock = product.variants.reduce((sum, v) => {
        const s = v.id === item.variantId ? Math.max(0, v.stock - item.quantity) : v.stock;
        return sum + s;
      }, 0);
      overrides[stockKey(product.id)] = totalVariantStock;
    } else {
      overrides[stockKey(product.id)] = Math.max(0, product.stock - item.quantity);
    }
  }

  writeStorage(STOCK_KEY, overrides);
}
