import { getProductPricing } from "../../utils/promotions.js";

const ASSET_OPTIONS = [
  { label: "Headphones", file: "headphones.png" },
  { label: "Polo Shirt", file: "Polo.png" },
  { label: "Running Shoes", file: "Shoe.png" },
  { label: "Backpack", file: "Bagpack.png" },
  { label: "Wrist Watch", file: "Watch.png" },
  { label: "Wallet", file: "Wallet.png" },
  { label: "Jeans", file: "jeans.png" },
  { label: "Jacket", file: "jacket.png" },
];

const assetUrl = (file) => new URL(`../../../assets/images/${file}`, import.meta.url).href;

export default function AdminProductForm(product = null, categories = []) {
  const p = product || {
    id: "",
    sku: "",
    name: "",
    brand: "",
    category: categories[0]?.name || "",
    description: "",
    price: "",
    originalPrice: "",
    stock: 10,
    status: "active",
    image: assetUrl("headphones.png"),
  };

  const pricing = p.id ? getProductPricing(p) : null;
  const currentPrice = pricing ? pricing.currentPrice : p.price;
  const originalPrice = pricing && pricing.hasDiscount ? pricing.originalPrice : "";
  const hasVariants = Array.isArray(p.variants) && p.variants.length > 0;

  return `
    <form id="admin-product-form" class="admin-panel" novalidate>
      <div class="admin-panel-head">
        <h2>${p.id ? "Edit Product" : "Add New Product"}</h2>
        <button type="button" class="btn btn-soft btn-sm" id="cancel-product-form">Cancel</button>
      </div>
      <input type="hidden" name="id" value="${p.id}">

      <div class="admin-form-grid">
        <label class="admin-field">
          <span>Product name *</span>
          <input type="text" name="name" value="${p.name}" required placeholder="e.g. Wireless Earbuds">
        </label>
        <label class="admin-field">
          <span>Brand</span>
          <input type="text" name="brand" value="${p.brand || ""}" placeholder="e.g. Auralux">
        </label>
        <label class="admin-field">
          <span>Category *</span>
          <select name="category" required>
            ${categories
              .map(
                (c) =>
                  `<option value="${c.name}" ${c.name === p.category ? "selected" : ""}>${c.name}</option>`
              )
              .join("")}
          </select>
        </label>
        <label class="admin-field">
          <span>Selling price (₱) *</span>
          <input type="number" name="price" step="0.01" min="0.01" value="${currentPrice}" required>
        </label>
        <label class="admin-field">
          <span>Original price (optional, ₱)</span>
          <input type="number" name="originalPrice" step="0.01" min="0" value="${originalPrice}">
        </label>
        <label class="admin-field">
          <span>Stock quantity *</span>
          <input type="number" name="stock" min="0" value="${p.stock}" required ${hasVariants ? "readonly" : ""}>
        </label>
        ${
          hasVariants
            ? `<div class="admin-field admin-field-full">
                 <span>Variant stock quantities</span>
                 <div class="admin-form-grid">
                   ${p.variants
                     .map(
                       (v) => `
                     <label class="admin-field">
                       <span>${Object.values(v.attributes || {}).join(" / ")}</span>
                       <input type="number" name="variant_stock_${v.id}" min="0" value="${v.stock}" required>
                     </label>`
                     )
                     .join("")}
                 </div>
               </div>`
            : ""
        }
        <label class="admin-field">
          <span>Status</span>
          <select name="status">
            <option value="active" ${p.status !== "inactive" ? "selected" : ""}>Active</option>
            <option value="inactive" ${p.status === "inactive" ? "selected" : ""}>Inactive</option>
          </select>
        </label>
        <label class="admin-field">
          <span>Select preset asset</span>
          <select id="preset-image-select">
            <option value="">Keep current / custom URL</option>
            ${ASSET_OPTIONS.map((a) => `<option value="${assetUrl(a.file)}">${a.label}</option>`).join("")}
          </select>
        </label>
        <label class="admin-field">
          <span>Or upload small image (&lt; 150 KB)</span>
          <input type="file" id="product-image-upload" accept="image/*">
        </label>
        <label class="admin-field admin-field-full">
          <span>Image URL / Path *</span>
          <input type="text" name="image" id="product-image-input" value="${p.image}">
        </label>
        <div class="admin-field admin-field-full">
          <span>Image preview</span>
          <img src="${p.image}" alt="Product preview" id="product-image-preview" class="admin-image-preview">
        </div>
        <label class="admin-field admin-field-full">
          <span>Description</span>
          <textarea name="description" rows="3" placeholder="Short product description">${p.description || ""}</textarea>
        </label>
      </div>

      <div id="product-form-error" class="admin-msg is-error" hidden></div>

      <div class="admin-actions-row">
        <button type="submit" class="btn btn-primary btn-sm">Save Product</button>
      </div>
    </form>`;
}
