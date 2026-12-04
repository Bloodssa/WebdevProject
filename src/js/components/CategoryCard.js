import { categoryIcon } from "../utils";
import { routes } from "../routes";

export default function CategoryCard({ name, count, image }) {
    // if image provided show image else icon
    const media = image ? `<img src="${image}" alt="" width="140" height="140" loading="lazy">`: categoryIcon(name, 40);

    return `
        <a class="category-card" href="${routes.shop({ category: name })}">
            <span class="category-icon">${media}</span>
            <span class="category-name">${name}</span>
            <span class="category-count">${count} ${count === 1 ? "item" : "items"}</span>
        </a>
    `;
}