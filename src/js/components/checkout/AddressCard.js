import { formatAddressLine } from "../../services/addressService.js";

export default function AddressCard(address, { selected = false } = {}) {
  return `
    <div class="address-card ${selected ? "is-selected" : ""}" data-address-id="${address.id}">
      <label class="address-radio-row">
        <input type="radio" name="deliveryAddress" value="${address.id}" ${selected ? "checked" : ""}>
        <div class="address-details">
          <div class="address-head">
            <strong>${address.recipient}</strong>
            <span class="muted small">${address.contactNumber}</span>
            ${address.isDefault ? `<span class="chip">Default</span>` : ""}
          </div>
          <p class="small muted">${formatAddressLine(address)}</p>
        </div>
      </label>
      <div class="address-actions">
        ${
          !address.isDefault
            ? `<button type="button" class="link-btn small" data-default-address="${address.id}">Set default</button>`
            : ""
        }
        <button type="button" class="link-btn small" data-edit-address="${address.id}">Edit</button>
        <button type="button" class="link-btn small text-coral" data-delete-address="${address.id}">Delete</button>
      </div>
    </div>`;
}
