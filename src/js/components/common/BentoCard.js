import { icon } from "../../utils/utils.js";

/**
 * Bento Grid card for brand showcase layouts.
 * Supports varied spans ("wide", "tall", "standard") and brand tones.
 */
export default function BentoCard({
  span = "standard",
  tone = "surface",
  tag,
  icon: iconName,
  title,
  text,
  image,
  imageAlt = "",
  stat,
  href,
  ctaLabel,
}) {
  const spanClass = span !== "standard" ? `bento-${span}` : "";
  const toneClass = `bento-tone-${tone}`;

  return `
    <article class="bento-card ${spanClass} ${toneClass}">
      <div class="bento-content">
        <div class="bento-top">
          ${iconName ? `<span class="bento-icon">${icon(iconName, 20)}</span>` : ""}
          ${tag ? `<span class="bento-tag">${tag}</span>` : ""}
        </div>
        <div class="bento-copy">
          <h3>${title}</h3>
          <p>${text}</p>
        </div>
        ${stat ? `<div class="bento-stat"><strong>${stat.value}</strong><span>${stat.label}</span></div>` : ""}
        ${href && ctaLabel ? `<a href="${href}" class="bento-link">${ctaLabel} ${icon("arrow", 15)}</a>` : ""}
      </div>
      ${
        image
          ? `<div class="bento-media">
               <img src="${image}" alt="${imageAlt}" width="320" height="320" loading="lazy">
             </div>`
          : ""
      }
    </article>`;
}
