import { icon } from "../../utils/utils.js";

// A promotional banner. Shows a photo when `image` is given, otherwise an icon.
export default function PromoCard({ theme, title, text, cta = "Shop now", href, image, icon: iconName = "tag" }) {
  const media = image
    ? `<img src="${image}" alt="" width="240" height="240" loading="lazy">`
    : icon(iconName, 56);

  return `
    <a class="banner ${theme}" href="${href}">
      <div class="banner-text">
        <h3>${title}</h3>
        <p>${text}</p>
        <span class="btn btn-light btn-sm">${cta}</span>
      </div>
      <div class="banner-media">${media}</div>
    </a>`;
}