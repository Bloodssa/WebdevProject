import { logout } from "../../services/authService.js";
import { routes } from "../../utils/routes.js";

export function initAdminShell(activeKey, pageTitle, session) {
  const sidebar = document.getElementById("admin-sidebar");
  const topbarTitle = document.getElementById("admin-page-title");
  const profileEl = document.getElementById("admin-profile-name");

  if (topbarTitle) topbarTitle.textContent = pageTitle;
  if (profileEl && session) {
    profileEl.textContent = `${session.fullName} · Admin`;
  }

  if (sidebar) {
    const navItems = [
      { key: "dashboard", label: "Dashboard", href: routes.adminDashboard() },
      { key: "products", label: "Products", href: routes.adminProducts() },
      { key: "categories", label: "Categories", href: routes.adminCategories() },
      { key: "inventory", label: "Inventory", href: routes.adminInventory() },
      { key: "orders", label: "Orders", href: routes.adminOrders() },
      { key: "customers", label: "Customers", href: routes.adminCustomers() },
    ];

    sidebar.innerHTML = `
      <div class="admin-brand">
        <a href="${routes.adminDashboard()}" class="logo">trendora</a>
        <span class="chip">ADMIN</span>
      </div>
      <nav class="admin-nav" aria-label="Admin navigation">
        ${navItems
          .map(
            (n) =>
              `<a href="${n.href}" class="${n.key === activeKey ? "active" : ""}">${n.label}</a>`
          )
          .join("")}
        <div class="admin-nav-divider"></div>
        <a href="${routes.home()}">Back to Store</a>
        <button type="button" id="admin-logout-btn">Logout</button>
      </nav>
    `;
  }

  document.getElementById("admin-menu-btn")?.addEventListener("click", () => {
    sidebar?.classList.toggle("is-open");
  });

  document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
    logout();
    location.href = routes.adminLogin();
  });
}
