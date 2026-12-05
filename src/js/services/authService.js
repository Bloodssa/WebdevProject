import { readStorage, removeStorage, writeStorage } from "../utils/storage.js";
import { routes } from "../utils/routes.js";

const USERS_KEY = "trendora_users";
const SESSION_KEY = "trendora_session";

const DEMO_USERS = [
  {
    id: "usr_admin_1",
    fullName: "Trendora Admin",
    username: "admin",
    email: "admin@trendora.com",
    password: "Admin123!",
    contactNumber: "09170000001",
    role: "admin",
    status: "active",
    createdAt: "2026-12-01T08:00:00+08:00",
  },
  {
    id: "usr_cust_1",
    fullName: "Juan Dela Cruz",
    username: "juandc",
    email: "customer@trendora.com",
    password: "Customer123!",
    contactNumber: "09171234567",
    role: "customer",
    status: "active",
    createdAt: "2026-12-01T09:00:00+08:00",
  },
];

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

/**
 * Seeds demo admin and customer accounts only when missing,
 * without overwriting existing accounts or passwords.
 */
export function ensureDemoUsers() {
  const existing = readStorage(USERS_KEY, null);
  const users = Array.isArray(existing) ? [...existing] : [];
  let changed = !Array.isArray(existing);

  for (const demo of DEMO_USERS) {
    const exists = users.some(
      (u) => u.email?.toLowerCase() === demo.email.toLowerCase() || u.id === demo.id
    );
    if (!exists) {
      users.push({ ...demo });
      changed = true;
    }
  }

  if (changed) {
    writeStorage(USERS_KEY, users);
  }
  return users;
}

export function getUsers() {
  return ensureDemoUsers().map(sanitizeUser);
}

export function getCustomers() {
  return getUsers().filter((u) => u.role === "customer");
}

export function getSession() {
  const session = readStorage(SESSION_KEY, null);
  if (!session || !session.userId || !session.role) return null;
  return session;
}

export function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  const user = ensureDemoUsers().find((u) => u.id === session.userId);
  return sanitizeUser(user) || session;
}

export function isAuthenticated() {
  return Boolean(getSession());
}

export function isAdmin() {
  return getSession()?.role === "admin";
}

function createSession(user) {
  const session = {
    userId: user.id,
    fullName: user.fullName,
    username: user.username || "",
    email: user.email,
    contactNumber: user.contactNumber || "",
    role: user.role,
    loggedInAt: new Date().toISOString(),
  };
  writeStorage(SESSION_KEY, session);
  return session;
}

export function registerCustomer({
  fullName,
  email,
  username = "",
  password,
  confirmPassword,
  contactNumber = "",
}) {
  const users = ensureDemoUsers();
  const cleanName = String(fullName || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanUsername = String(username || "").trim();
  const cleanPhone = String(contactNumber || "").trim();
  const pwd = String(password || "");
  const confirm = String(confirmPassword || "");

  if (!cleanName) return { ok: false, error: "Full name is required." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (pwd.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }
  if (pwd !== confirm) {
    return { ok: false, error: "Passwords do not match." };
  }
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: "An account with this email already exists." };
  }
  if (cleanUsername && users.some((u) => u.username?.toLowerCase() === cleanUsername.toLowerCase())) {
    return { ok: false, error: "This username is already taken." };
  }

  // Always assign the customer role for public registration
  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    fullName: cleanName,
    username: cleanUsername || cleanEmail.split("@")[0],
    email: cleanEmail,
    password: pwd,
    contactNumber: cleanPhone,
    role: "customer",
    status: "active",
    createdAt: new Date().toISOString(),
  };

  writeStorage(USERS_KEY, [...users, newUser]);
  const session = createSession(newUser);
  return { ok: true, user: sanitizeUser(newUser), session };
}

export function login(identifier, password, { requiredRole = null } = {}) {
  const users = ensureDemoUsers();
  const idClean = String(identifier || "").trim().toLowerCase();
  const pwd = String(password || "");

  if (!idClean || !pwd) {
    return { ok: false, error: "Email and password are required." };
  }

  const user = users.find(
    (u) => u.email.toLowerCase() === idClean || (u.username && u.username.toLowerCase() === idClean)
  );

  if (!user || user.password !== pwd) {
    return { ok: false, error: "Invalid email or password." };
  }

  if (user.status === "inactive") {
    return { ok: false, error: "This account is currently inactive." };
  }

  if (requiredRole && user.role !== requiredRole) {
    return {
      ok: false,
      error:
        requiredRole === "admin"
          ? "Access denied. This account does not have Administrator permissions."
          : "This is an administrator account. Please switch to Admin Sign In.",
    };
  }

  const session = createSession(user);
  return { ok: true, user: sanitizeUser(user), session };
}

export function logout() {
  removeStorage(SESSION_KEY);
}

/**
 * Guards protected admin pages.
 * Redirects unauthenticated visitors to admin login, and customers to storefront home.
 */
export function requireAdmin() {
  const session = getSession();
  if (!session) {
    if (typeof location !== "undefined") location.replace(routes.adminLogin());
    return null;
  }
  if (session.role !== "admin") {
    if (typeof location !== "undefined") location.replace(routes.home());
    return null;
  }
  return session;
}

export function requireCustomer() {
  const session = getSession();
  if (!session) {
    if (typeof location !== "undefined") {
      location.replace(routes.login({ redirect: location.href }));
    }
    return null;
  }
  if (session.role !== "customer") {
    if (typeof location !== "undefined") {
      location.replace(routes.adminDashboard());
    }
    return null;
  }
  return session;
}
