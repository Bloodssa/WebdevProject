import { icon } from "../../utils/utils.js";

export default function SectionHeader({ title, subtitle, link }) {
  return `
    <div class="section-head">
      <div>
        <h2>${title}</h2>
        ${subtitle ? `<p>${subtitle}</p>` : ""}
      </div>
      ${link ? `<a href="${link.href}" class="see-all">${link.label} ${icon("arrow", 16)}</a>` : ""}
    </div>`;
}
