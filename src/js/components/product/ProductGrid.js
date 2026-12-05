import ProductCard from "./ProductCard.js";

// Returns the grid's contents (cards or an empty state). The .product-grid
// wrapper stays in the page, so only its children are ever replaced.
export default function ProductGrid(products, { emptyTitle = "No products found", emptyText = "Try adjusting your filters or search term." } = {}) {
  if (!products.length) {
    return `
      <div class="empty-state">
        <h3>${emptyTitle}</h3>
        <p class="muted">${emptyText}</p>
      </div>`;
  }
  return products.map(ProductCard).join("");
}
