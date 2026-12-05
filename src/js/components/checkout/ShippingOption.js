import { formatPrice } from "../../utils/utils.js";

export default function ShippingOption(method, { selected = false } = {}) {
  return `
    <label class="choice-card ${selected ? "is-selected" : ""}">
      <input type="radio" name="shippingMethod" value="${method.id}" ${selected ? "checked" : ""}>
      <div class="choice-body">
        <div class="choice-top">
          <strong>${method.name}</strong>
          <strong class="text-primary">${formatPrice(method.fee)}</strong>
        </div>
        <p class="small muted">${method.eta} · ${method.description}</p>
      </div>
    </label>`;
}
