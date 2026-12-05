import { sampleAddresses } from "../mocks/addresses.js";
import { readStorage, writeStorage } from "../utils/storage.js";

const ADDRESS_KEY = "trendora_addresses";
const ADDRESS_INIT_KEY = "trendora_addresses_initialized";

const REQUIRED_FIELDS = [
  ["recipient", "Recipient full name"],
  ["contactNumber", "Contact number"],
  ["houseNumber", "House / Unit / Building number"],
  ["street", "Street"],
  ["barangay", "Barangay"],
  ["city", "City / Municipality"],
  ["province", "Province"],
  ["postalCode", "Postal code"],
  ["country", "Country"],
];

function isValidPhilippinePhone(raw) {
  const digits = String(raw || "").replace(/[\s\-()]/g, "");
  // Accepts 09XXXXXXXXX (11 digits) or +639XXXXXXXXX / 639XXXXXXXXX
  return /^(09\d{9}|\+?639\d{9})$/.test(digits);
}

export function validateAddress(data) {
  const errors = [];
  const fieldErrors = {};

  for (const [field, label] of REQUIRED_FIELDS) {
    const val = String(data?.[field] || "").trim();
    if (!val) {
      const msg = `${label} is required.`;
      errors.push(msg);
      fieldErrors[field] = msg;
    }
  }

  const phone = String(data?.contactNumber || "").trim();
  if (phone && !isValidPhilippinePhone(phone)) {
    const msg = "Enter a valid Philippine mobile number (e.g. 09171234567 or +639171234567).";
    errors.push(msg);
    fieldErrors.contactNumber = msg;
  }

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

/**
 * Seeds sample delivery addresses once when localStorage has no saved addresses yet.
 * Never overwrites existing user addresses.
 */
export function ensureSampleAddresses() {
  const existing = readStorage(ADDRESS_KEY, null);
  const initialized = readStorage(ADDRESS_INIT_KEY, false);

  if (Array.isArray(existing) && existing.length > 0) {
    if (!initialized) writeStorage(ADDRESS_INIT_KEY, true);
    return existing;
  }

  if (!initialized) {
    const seeded = sampleAddresses.map((a) => ({ ...a }));
    writeStorage(ADDRESS_KEY, seeded);
    writeStorage(ADDRESS_INIT_KEY, true);
    return seeded;
  }

  return Array.isArray(existing) ? existing : [];
}

export function getAddresses() {
  return ensureSampleAddresses();
}

export function getAddressById(id) {
  return getAddresses().find((a) => a.id === id) || null;
}

export function getDefaultAddress() {
  const list = getAddresses();
  return list.find((a) => a.isDefault) || list[0] || null;
}

export function saveAddress(data) {
  const normalized = {
    id: String(data?.id || "").trim() || `addr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    recipient: String(data?.recipient || "").trim(),
    contactNumber: String(data?.contactNumber || "").trim(),
    houseNumber: String(data?.houseNumber || "").trim(),
    street: String(data?.street || "").trim(),
    barangay: String(data?.barangay || "").trim(),
    city: String(data?.city || "").trim(),
    province: String(data?.province || "").trim(),
    postalCode: String(data?.postalCode || "").trim(),
    country: String(data?.country || "Philippines").trim() || "Philippines",
    isDefault: Boolean(data?.isDefault),
  };

  const validation = validateAddress(normalized);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors, fieldErrors: validation.fieldErrors };
  }

  let list = [...getAddresses()];
  if (list.length === 0) normalized.isDefault = true;

  if (normalized.isDefault) {
    list = list.map((a) => ({ ...a, isDefault: false }));
  }

  const index = list.findIndex((a) => a.id === normalized.id);
  if (index >= 0) {
    list[index] = normalized;
  } else {
    list.push(normalized);
  }

  const saved = writeStorage(ADDRESS_KEY, list);
  if (!saved) {
    return {
      ok: false,
      errors: ["Unable to save address to browser storage. Please check storage permissions."],
      fieldErrors: {},
    };
  }
  writeStorage(ADDRESS_INIT_KEY, true);

  return { ok: true, address: normalized };
}

export function setDefaultAddress(id) {
  const list = getAddresses().map((a) => ({
    ...a,
    isDefault: a.id === id,
  }));
  writeStorage(ADDRESS_KEY, list);
  return list;
}

export function deleteAddress(id) {
  const list = getAddresses().filter((a) => a.id !== id);
  if (list.length > 0 && !list.some((a) => a.isDefault)) {
    list[0].isDefault = true;
  }
  writeStorage(ADDRESS_KEY, list);
  writeStorage(ADDRESS_INIT_KEY, true);
  return list;
}

export function formatAddressLine(addr) {
  if (!addr) return "";
  return [
    `${addr.houseNumber} ${addr.street}`.trim(),
    addr.barangay,
    addr.city,
    addr.province,
    addr.postalCode,
    addr.country,
  ]
    .filter(Boolean)
    .join(", ");
}
