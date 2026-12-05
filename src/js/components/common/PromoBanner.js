import { icon } from "../../utils/utils.js";

/**
 * Promotional banner supporting brand themes:
 * banner-green | banner-purple | banner-coral | banner-white
 */
export default function PromoBanner({
  theme = "banner-green",
  badge,
  title,
  text,
  cta = "Shop now",
  href,
  image,
  icon: iconName = "tag",
}) {
  const media = image
    ? `<img src="${image}" alt="" width="240" height="240" loading="lazy">`
    : icon(iconName, 44);
  const btnClass = theme === "banner-white" ? "btn btn-primary btn-sm" : "btn btn-light btn-sm";

  return `
    <a class="promo-banner banner ${theme}" href="${href}">
      <div class="banner-text">
        ${badge ? `<span class="promo-badge">${badge}</span>` : ""}
        <h3>${title}</h3>
        <p>${text}</p>
        <span class="${btnClass}">${cta} ${icon("arrow", 14)}</span>
      </div>
      <div class="banner-media">${media}</div>
    </a>`;
}
