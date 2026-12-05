import { products as baseProducts } from "../mocks/products.js";
import { readStorage, writeStorage } from "../utils/storage.js";

const PRODUCTS_KEY = "trendora_products";
const CATEGORIES_KEY = "trendora_categories";
const STOCK_KEY = "trendora_stock";

function getStockOverrides() {
  const data = readStorage(STOCK_KEY, {});
  return data && typeof data === "object" ? data : {};
}

export const stockKey = (productId, variantId) =>
  variantId ? `${productId}::${variantId}` : String(productId);

function normalizeProduct(p) {
  const nowIso = new Date().toISOString();
  const base = baseProducts.find((b) => b.id === Number(p.id));
  const needsDefaultImageRefresh =
    base && (!p.image || String(p.image).includes("headphones.png"));
  return {
    ...p,
    id: Number(p.id),
    sku: p.sku || `TRD-${String(p.id).padStart(4, "0")}`,
    image: needsDefaultImageRefresh ? base.image : p.image,
    images: Array.isArray(p.images) && p.images.length ? p.images : base?.images,
    status: p.status === "inactive" ? "inactive" : "active",
    createdAt: p.createdAt || "2026-12-01T00:00:00+08:00",
    updatedAt: p.updatedAt || nowIso,
  };
}

/**
 * Seeds trendora_products once from mock products without overwriting admin changes.
 */
export function ensureProductsInitialized() {
  const stored = readStorage(PRODUCTS_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) {
    return stored.map(normalizeProduct);
  }
  const seeded = baseProducts.map(normalizeProduct);
  writeStorage(PRODUCTS_KEY, seeded);
  return seeded;
}

export function ensureCategoriesInitialized() {
  const stored = readStorage(CATEGORIES_KEY, null);
  if (Array.isArray(stored) && stored.length > 0) return stored;

  const names = [...new Set(ensureProductsInitialized().map((p) => p.category).filter(Boolean))];
  const seeded = names.map((name, idx) => ({
    id: `cat_${idx + 1}`,
    name,
    createdAt: "2026-12-01T00:00:00+08:00",
  }));
  writeStorage(CATEGORIES_KEY, seeded);
  return seeded;
}

export function getProducts({ includeInactive = true } = {}) {
  const overrides = getStockOverrides();
  const list = ensureProductsInitialized().map((p) => {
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
      stock: Math.max(0, Number(productStock) || 0),
      ...(variants ? { variants } : {}),
    };
  });

  return includeInactive ? list : list.filter((p) => p.status !== "inactive");
}

export function getActiveProducts() {
  return getProducts({ includeInactive: false });
}

export function getProductById(id) {
  const numId = Number(id);
  return getProducts({ includeInactive: true }).find((p) => p.id === numId) || null;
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
  if (!product || product.status === "inactive") return 0;
  if (Array.isArray(product.variants) && product.variants.length) {
    const variant = resolveVariant(product, variantId);
    return variant ? Math.max(0, Number(variant.stock) || 0) : 0;
  }
  return Math.max(0, Number(product.stock) || 0);
}

export function saveProduct(data) {
  const name = String(data?.name || "").trim();
  const category = String(data?.category || "").trim();
  const rawPrice = String(data?.price ?? "").trim();
  const price = rawPrice === "" ? NaN : Number(rawPrice);
  const rawOriginal = String(data?.originalPrice ?? "").trim();
  const originalPrice = rawOriginal === "" ? null : Number(rawOriginal);
  const rawStock = String(data?.stock ?? "").trim();
  const stock = rawStock === "" ? NaN : Number(rawStock);

  if (!name) return { ok: false, error: "Product name is required." };
  if (!category) return { ok: false, error: "Category is required." };
  if (!Number.isFinite(price) || price <= 0) {
    return { ok: false, error: "Price must be greater than zero." };
  }
  if (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice < 0)) {
    return { ok: false, error: "Original price cannot be negative." };
  }
  if (!Number.isFinite(stock) || stock < 0) {
    return { ok: false, error: "Stock cannot be negative." };
  }

  const list = getProducts({ includeInactive: true });
  const isEdit = Boolean(data?.id);
  const id = isEdit ? Number(data.id) : Math.max(0, ...list.map((p) => p.id)) + 1;
  const existing = isEdit ? list.find((p) => p.id === id) : null;

  if (isEdit && !existing) {
    return { ok: false, error: "Product to edit was not found." };
  }

  const sku = String(data?.sku || existing?.sku || `TRD-${String(id).padStart(4, "0")}`).trim();
  if (list.some((p) => p.id !== id && p.sku?.toLowerCase() === sku.toLowerCase())) {
    return { ok: false, error: `SKU "${sku}" is already used by another product.` };
  }

  const defaultImg = new URL("../../assets/images/headphones.png", import.meta.url).href;
  const image = String(data?.image || existing?.image || defaultImg).trim();
  const nowIso = new Date().toISOString();

  // Sync promotion with edited price & originalPrice.
  // If originalPrice > price, keep/create active promotion; otherwise clear promotion
  // so an old promoPrice never overrides the admin's updated selling price.
  let promotion = null;
  if (originalPrice !== null && originalPrice > price) {
    promotion = {
      enabled: true,
      type: existing?.promotion?.type || "regular",
      promoPrice: price,
      startsAt: existing?.promotion?.startsAt || "2026-12-01T00:00:00+08:00",
      endsAt: existing?.promotion?.endsAt || "2026-12-31T23:59:59+08:00",
    };
  }

  // Sync variants if present
  let variants = existing?.variants ? existing.variants.map((v) => ({ ...v })) : null;
  let finalStock = Math.floor(stock);
  const overrides = getStockOverrides();

  if (variants && data?.variantStocks && typeof data.variantStocks === "object") {
    for (const v of variants) {
      if (v.id in data.variantStocks) {
        const vStock = Number(data.variantStocks[v.id]);
        if (!Number.isFinite(vStock) || vStock < 0) {
          return { ok: false, error: "Variant stock cannot be negative." };
        }
        v.stock = Math.floor(vStock);
      }
      overrides[stockKey(id, v.id)] = v.stock;
    }
    finalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  } else if (variants && variants.length > 0 && existing && finalStock !== existing.stock) {
    // Keep first variant aligned if parent stock was edited without per-variant breakdown
    const diff = finalStock - existing.stock;
    variants[0].stock = Math.max(0, variants[0].stock + diff);
    finalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    for (const v of variants) {
      overrides[stockKey(id, v.id)] = v.stock;
    }
  }

  const baseRecord = { ...(existing || {}) };
  delete baseRecord.promotion;

  const record = {
    ...baseRecord,
    id,
    sku,
    name,
    brand: String(data?.brand || existing?.brand || "").trim(),
    category,
    description: String(data?.description || "").trim(),
    price: originalPrice !== null && originalPrice > price ? originalPrice : price,
    image,
    rating: existing?.rating ?? 4.5,
    stock: finalStock,
    status: data?.status === "inactive" ? "inactive" : "active",
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
    ...(variants ? { variants } : {}),
    ...(promotion ? { promotion } : {}),
  };

  overrides[stockKey(id)] = record.stock;
  writeStorage(STOCK_KEY, overrides);

  const nextList = existing
    ? list.map((p) => (p.id === id ? record : p))
    : [...list, record];

  const saved = writeStorage(PRODUCTS_KEY, nextList);
  if (!saved) {
    return { ok: false, error: "Unable to save product to browser storage." };
  }

  // Ensure category exists in trendora_categories
  const cats = ensureCategoriesInitialized();
  if (!cats.some((c) => c.name.toLowerCase() === category.toLowerCase())) {
    writeStorage(CATEGORIES_KEY, [
      ...cats,
      { id: `cat_${Date.now()}`, name: category, createdAt: nowIso },
    ]);
  }

  return { ok: true, product: record };
}

export function deleteOrDeactivateProduct(productId, orders = []) {
  const id = Number(productId);
  const list = getProducts({ includeInactive: true });
  const target = list.find((p) => p.id === id);
  if (!target) return { ok: false, error: "Product not found." };

  const referencedInOrders = orders.some((o) =>
    Array.isArray(o.items) && o.items.some((item) => Number(item.productId) === id)
  );

  if (referencedInOrders) {
    const updated = list.map((p) =>
      p.id === id ? { ...p, status: "inactive", updatedAt: new Date().toISOString() } : p
    );
    writeStorage(PRODUCTS_KEY, updated);
    return { ok: true, mode: "deactivated", product: updated.find((p) => p.id === id) };
  }

  const remaining = list.filter((p) => p.id !== id);
  writeStorage(PRODUCTS_KEY, remaining);
  return { ok: true, mode: "deleted" };
}

// ---- Category Management --------------------------------------------------
export function getCategories() {
  const cats = ensureCategoriesInitialized();
  const prods = getProducts({ includeInactive: true });
  return cats.map((c) => ({
    ...c,
    productCount: prods.filter((p) => p.category === c.name).length,
  }));
}

export function addCategory(name) {
  const clean = String(name || "").trim();
  if (!clean) return { ok: false, error: "Category name is required." };

  const cats = ensureCategoriesInitialized();
  if (cats.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
    return { ok: false, error: `Category "${clean}" already exists.` };
  }

  const record = {
    id: `cat_${Date.now()}`,
    name: clean,
    createdAt: new Date().toISOString(),
  };
  writeStorage(CATEGORIES_KEY, [...cats, record]);
  return { ok: true, category: record };
}

export function updateCategory(id, newName) {
  const clean = String(newName || "").trim();
  if (!clean) return { ok: false, error: "Category name is required." };

  const cats = ensureCategoriesInitialized();
  const target = cats.find((c) => c.id === id);
  if (!target) return { ok: false, error: "Category not found." };

  if (cats.some((c) => c.id !== id && c.name.toLowerCase() === clean.toLowerCase())) {
    return { ok: false, error: `Category "${clean}" already exists.` };
  }

  const oldName = target.name;
  const nextCats = cats.map((c) => (c.id === id ? { ...c, name: clean } : c));
  writeStorage(CATEGORIES_KEY, nextCats);

  // Keep all product category references consistent
  const prods = getProducts({ includeInactive: true }).map((p) =>
    p.category === oldName ? { ...p, category: clean, updatedAt: new Date().toISOString() } : p
  );
  writeStorage(PRODUCTS_KEY, prods);

  return { ok: true };
}

export function deleteCategory(id) {
  const cats = ensureCategoriesInitialized();
  const target = cats.find((c) => c.id === id);
  if (!target) return { ok: false, error: "Category not found." };

  const assignedCount = getProducts({ includeInactive: true }).filter(
    (p) => p.category === target.name
  ).length;

  if (assignedCount > 0) {
    return {
      ok: false,
      error: `Cannot delete "${target.name}" because ${assignedCount} product(s) are still assigned to it.`,
    };
  }

  writeStorage(CATEGORIES_KEY, cats.filter((c) => c.id !== id));
  return { ok: true };
}
