import { icon } from "../../utils/utils.js";

export default function AdminEmptyState({
  iconName = "tag",
  title,
  description,
  actionLabel = "",
  actionId = "",
}) {
  return `
    <div class="admin-empty-state">
      <span class="admin-empty-icon">${icon(iconName, 22)}</span>
      <h3>${title}</h3>
      <p class="muted small">${description}</p>
      ${
        actionLabel && actionId
          ? `<button type="button" class="btn btn-primary btn-sm" id="${actionId}">${actionLabel}</button>`
          : ""
      }
    </div>`;
}
