import { formatPrice, renderRating } from "../utils.js";
import { routes } from "../routes.js";

export default function ProductCard(product) {
  const badge = product.rating >= 4.8 ? `<span class="card-badge">Top rated</span>` : "";
  const stock =
    product.stock <= 15
      ? `<span class="stock low">Only ${product.stock} left</span>`
      : `<span class="stock">In stock</span>`;

  return `
    <article class="card">
      <a href="${routes.product(product.id)}" class="card-link">
        <div class="card-media">
          ${badge}
          <img src="${product.image}" alt="${product.name}" width="400" height="400" loading="lazy">
        </div>
        <div class="card-body">
          <span class="chip">${product.category}</span>
          <h3 class="card-title">${product.name}</h3>
          ${renderRating(product.rating)}
          <p class="card-price">${formatPrice(product.price)}</p>
          ${stock}
        </div>
      </a>
      <div class="card-footer">
        <button type="button" class="btn btn-soft btn-sm btn-block" data-add-to-cart="${product.id}">
          Add to cart
        </button>
      </div>
    </article>`;
}
