import { requireAdmin } from "../../services/authService.js";
import { getOrders } from "../../services/orderService.js";
import {
  deleteOrDeactivateProduct,
  getCategories,
  getProductById,
  getProducts,
  saveProduct,
} from "../../services/productService.js";
import { getProductPricing } from "../../utils/promotions.js";
import { formatPrice } from "../../utils/utils.js";
import { initAdminShell } from "../../components/admin/AdminShell.js";
import AdminEmptyState from "../../components/admin/AdminEmptyState.js";
import AdminProductForm from "../../components/admin/AdminProductForm.js";

const session = requireAdmin();
if (session) {
  initAdminShell("products", "Products", session);
  const root = document.getElementById("admin-products-root");

  let showForm = false;
  let editingId = null;
  let search = "";
  let categoryFilter = "All";
  let statusFilter = "all";
  let feedback = null;

  function render() {
    const allProducts = getProducts({ includeInactive: true });
    const categories = getCategories();
    const editingProduct = editingId ? getProductById(editingId) : null;

    const filtered = allProducts.filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q);
      const matchesCat = categoryFilter === "All" || p.category === categoryFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && p.status !== "inactive") ||
        (statusFilter === "inactive" && p.status === "inactive") ||
        (statusFilter === "out_of_stock" && p.stock <= 0);
      return matchesQ && matchesCat && matchesStatus;
    });

    const productsBody = !allProducts.length
      ? AdminEmptyState({
          iconName: "bag",
          title: "No products found",
          description: "Add your first product to start building your catalog.",
          actionLabel: "Add Product",
          actionId: "empty-add-product-btn",
        })
      : !filtered.length
      ? AdminEmptyState({
          iconName: "search",
          title: search.trim() ? "No matching products" : "No products match this filter",
          description: search.trim()
            ? `No products matched "${search.trim()}". Try a different search term.`
            : "Try selecting a different category or status filter.",
          actionLabel: "Reset filters",
          actionId: "reset-product-filters",
        })
      : `<div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered
                .map((p) => {
                  const pricing = getProductPricing(p);
                  return `
                    <tr>
                      <td>
                        <div class="admin-product-cell">
                          <img src="${p.image}" alt="${p.name}" class="admin-thumb" width="44" height="44">
                          <div>
                            <strong>${p.name}</strong>
                            ${p.brand ? `<div class="muted small">${p.brand}</div>` : ""}
                          </div>
                        </div>
                      </td>
                      <td>${p.category}</td>
                      <td>
                        <strong>${formatPrice(pricing.currentPrice)}</strong>
                        ${pricing.hasDiscount ? `<div class="muted small" style="text-decoration:line-through">${formatPrice(pricing.originalPrice)}</div>` : ""}
                      </td>
                      <td>${p.stock}</td>
                      <td>
                        <span class="status-badge ${p.status === "inactive" ? "status-cancelled" : "status-delivered"}">
                          ${p.status === "inactive" ? "Inactive" : "Active"}
                        </span>
                      </td>
                      <td>
                        <div class="admin-actions-row">
                          <button type="button" class="btn btn-soft btn-sm" data-edit-product="${p.id}">Edit</button>
                          <button type="button" class="btn btn-soft btn-sm text-coral" data-delete-product="${p.id}">Delete</button>
                        </div>
                      </td>
                    </tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>`;

    root.innerHTML = `
      ${feedback ? `<div class="admin-msg ${feedback.ok ? "is-success" : "is-error"}">${feedback.text}</div>` : ""}

      ${showForm ? AdminProductForm(editingProduct, categories) : ""}

      <section class="admin-panel admin-panel-main" aria-label="Product catalog">
        <div class="admin-panel-head">
          <h2>All Products (${filtered.length})</h2>
          <button type="button" class="btn btn-primary btn-sm" id="add-product-btn">+ Add Product</button>
        </div>

        <div class="admin-toolbar">
          <input type="search" id="prod-search" class="input" value="${search}" placeholder="Search name, brand...">
          <select id="prod-cat-filter" class="select">
            <option value="All">All categories</option>
            ${categories
              .map(
                (c) =>
                  `<option value="${c.name}" ${c.name === categoryFilter ? "selected" : ""}>${c.name}</option>`
              )
              .join("")}
          </select>
          <select id="prod-status-filter" class="select">
            <option value="all" ${statusFilter === "all" ? "selected" : ""}>All statuses</option>
            <option value="active" ${statusFilter === "active" ? "selected" : ""}>Active</option>
            <option value="inactive" ${statusFilter === "inactive" ? "selected" : ""}>Inactive</option>
            <option value="out_of_stock" ${statusFilter === "out_of_stock" ? "selected" : ""}>Out of Stock</option>
          </select>
        </div>

        ${productsBody}
      </section>
    `;
  }

  root.addEventListener("input", (e) => {
    if (e.target.id === "prod-search") {
      search = e.target.value;
      render();
      const input = document.getElementById("prod-search");
      if (input) {
        input.focus();
        input.setSelectionRange(search.length, search.length);
      }
      return;
    }

    if (e.target.id === "product-image-input") {
      const preview = document.getElementById("product-image-preview");
      if (preview && e.target.value) preview.src = e.target.value;
    }
  });

  root.addEventListener("change", (e) => {
    if (e.target.id === "prod-cat-filter") {
      categoryFilter = e.target.value;
      render();
      return;
    }
    if (e.target.id === "prod-status-filter") {
      statusFilter = e.target.value;
      render();
      return;
    }
    if (e.target.id === "preset-image-select" && e.target.value) {
      const imgInput = document.getElementById("product-image-input");
      const preview = document.getElementById("product-image-preview");
      if (imgInput) imgInput.value = e.target.value;
      if (preview) preview.src = e.target.value;
      return;
    }
    if (e.target.id === "product-image-upload") {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 150 * 1024) {
        const errEl = document.getElementById("product-form-error");
        if (errEl) {
          errEl.textContent = "Image exceeds 150 KB limit for browser storage. Please choose a smaller image or use a preset asset.";
          errEl.hidden = false;
        }
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const imgInput = document.getElementById("product-image-input");
        const preview = document.getElementById("product-image-preview");
        if (imgInput) imgInput.value = reader.result;
        if (preview) preview.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
  });

  root.addEventListener("click", (e) => {
    if (e.target.closest("#add-product-btn") || e.target.closest("#empty-add-product-btn")) {
      showForm = true;
      editingId = null;
      feedback = null;
      render();
      return;
    }

    if (e.target.closest("#reset-product-filters")) {
      search = "";
      categoryFilter = "All";
      statusFilter = "all";
      render();
      return;
    }

    if (e.target.closest("#cancel-product-form")) {
      showForm = false;
      editingId = null;
      render();
      return;
    }

    const editBtn = e.target.closest("[data-edit-product]");
    if (editBtn) {
      editingId = Number(editBtn.dataset.editProduct);
      showForm = true;
      feedback = null;
      render();
      return;
    }

    const delBtn = e.target.closest("[data-delete-product]");
    if (delBtn) {
      const id = Number(delBtn.dataset.deleteProduct);
      const prod = getProductById(id);
      if (!prod) return;
      if (!confirm(`Delete or deactivate "${prod.name}"? Products referenced by historical orders will be marked inactive to preserve order records.`)) {
        return;
      }
      const res = deleteOrDeactivateProduct(id, getOrders());
      feedback = res.ok
        ? {
            ok: true,
            text:
              res.mode === "deactivated"
                ? `"${prod.name}" has existing order records and was marked Inactive.`
                : `"${prod.name}" was deleted.`,
          }
        : { ok: false, text: res.error };
      render();
    }
  });

  root.addEventListener("submit", (e) => {
    if (e.target.id !== "admin-product-form") return;
    e.preventDefault();

    const fd = new FormData(e.target);
    const raw = Object.fromEntries(fd.entries());
    const variantStocks = {};
    for (const [k, v] of Object.entries(raw)) {
      if (k.startsWith("variant_stock_")) {
        variantStocks[k.replace("variant_stock_", "")] = Number(v);
      }
    }
    if (Object.keys(variantStocks).length > 0) {
      raw.variantStocks = variantStocks;
    }
    const res = saveProduct(raw);
    if (!res.ok) {
      const errEl = document.getElementById("product-form-error");
      if (errEl) {
        errEl.textContent = res.error;
        errEl.hidden = false;
      }
      return;
    }

    showForm = false;
    editingId = null;
    feedback = { ok: true, text: `Saved "${res.product.name}". Storefront updated.` };
    render();
  });

  render();
}
