import { routes } from "../../utils/routes.js";

export default function BrandCard({ name, category }) {
  return `
    <a class="brand-card" href="${routes.shop({ category })}">
      <span class="brand-mark" aria-hidden="true">${name.charAt(0)}</span>
      <span class="brand-info">
        <span class="brand-name">${name}</span>
        <span class="brand-meta">${category}</span>
      </span>
    </a>`;
}