import { categoryIcon } from "../../utils/utils.js";
import { routes } from "../../utils/routes.js";

// `image` is optional; without it the category's icon is shown instead.
export default function CategoryCard({ name, count, image }) {
  const media = image
    ? `<img src="${image}" alt="" width="140" height="140" loading="lazy">`
    : categoryIcon(name, 40);

  return `
    <a class="category-card" href="${routes.shop({ category: name })}">
      <span class="category-icon">${media}</span>
      <span class="category-name">${name}</span>
      <span class="category-count">${count} ${count === 1 ? "item" : "items"}</span>
    </a>`;
}