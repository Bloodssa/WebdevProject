const escapeAttr = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export default function AddressForm(address = null, { fieldErrors = {}, formError = "" } = {}) {
  const a = address || {
    id: "",
    recipient: "",
    contactNumber: "",
    houseNumber: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
    postalCode: "",
    country: "Philippines",
    isDefault: false,
  };

  const err = (name) =>
    fieldErrors[name] ? `<span class="field-error">${fieldErrors[name]}</span>` : "";
  const invalidClass = (name) => (fieldErrors[name] ? "is-invalid" : "");

  return `
    <form id="address-form" class="address-form" novalidate>
      <input type="hidden" name="id" value="${escapeAttr(a.id)}">
      <div class="form-grid">
        <label class="field ${invalidClass("recipient")}">
          <span>Recipient full name *</span>
          <input type="text" name="recipient" value="${escapeAttr(a.recipient)}" required placeholder="e.g. Juan Dela Cruz">
          ${err("recipient")}
        </label>
        <label class="field ${invalidClass("contactNumber")}">
          <span>Contact number *</span>
          <input type="tel" name="contactNumber" value="${escapeAttr(a.contactNumber)}" required placeholder="e.g. 09171234567">
          ${err("contactNumber")}
        </label>
        <label class="field ${invalidClass("houseNumber")}">
          <span>House / Unit / Building number *</span>
          <input type="text" name="houseNumber" value="${escapeAttr(a.houseNumber)}" required placeholder="e.g. 123 Unit B">
          ${err("houseNumber")}
        </label>
        <label class="field ${invalidClass("street")}">
          <span>Street *</span>
          <input type="text" name="street" value="${escapeAttr(a.street)}" required placeholder="e.g. Mabini St.">
          ${err("street")}
        </label>
        <label class="field ${invalidClass("barangay")}">
          <span>Barangay *</span>
          <input type="text" name="barangay" value="${escapeAttr(a.barangay)}" required placeholder="e.g. Banilad">
          ${err("barangay")}
        </label>
        <label class="field ${invalidClass("city")}">
          <span>City / Municipality *</span>
          <input type="text" name="city" value="${escapeAttr(a.city)}" required placeholder="e.g. Mandaue City">
          ${err("city")}
        </label>
        <label class="field ${invalidClass("province")}">
          <span>Province *</span>
          <input type="text" name="province" value="${escapeAttr(a.province)}" required placeholder="e.g. Cebu">
          ${err("province")}
        </label>
        <label class="field ${invalidClass("postalCode")}">
          <span>Postal code *</span>
          <input type="text" name="postalCode" value="${escapeAttr(a.postalCode)}" required placeholder="e.g. 6014">
          ${err("postalCode")}
        </label>
        <label class="field field-full ${invalidClass("country")}">
          <span>Country *</span>
          <input type="text" name="country" value="${escapeAttr(a.country || "Philippines")}" required>
          ${err("country")}
        </label>
      </div>
      <label class="check" style="margin-top:12px">
        <input type="checkbox" name="isDefault" ${a.isDefault ? "checked" : ""}> Set as default delivery address
      </label>
      <div class="form-error" id="address-form-error" ${formError ? "" : "hidden"}>${formError}</div>
      <div class="address-form-actions">
        <button type="submit" class="btn btn-primary btn-sm">Save address</button>
        <button type="button" class="btn btn-soft btn-sm" id="cancel-address-form">Cancel</button>
      </div>
    </form>`;
}
