/**
 * Safe localStorage persistence helpers with JSON error handling.
 */

export function readStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function updateStorage(key, updater, fallback = null) {
  const current = readStorage(key, fallback);
  const next = updater(current);
  writeStorage(key, next);
  return next;
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors in restricted environments
  }
}
