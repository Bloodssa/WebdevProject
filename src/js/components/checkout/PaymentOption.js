export default function PaymentOption(method, { selected = false } = {}) {
  return `
    <label class="choice-card ${selected ? "is-selected" : ""}">
      <input type="radio" name="paymentMethod" value="${method.id}" ${selected ? "checked" : ""}>
      <div class="choice-body">
        <strong>${method.name}</strong>
        <p class="small muted">${method.description}</p>
      </div>
    </label>`;
}
