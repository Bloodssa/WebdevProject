import { addToCart, updateCartCount } from "./cart.js";
import { flash, icon } from "./utils.js";
import { routes } from "./routes.js";

const page = document.body.dataset.page;

const links = [
  { key: "home", href: routes.home(), label: "Home" },
  { key: "shop", href: routes.shop(), label: "Shop" },
  { key: "deals", href: routes.deals(), label: "Deals" },
  { key: "about-us", href: routes.about(), label: "About Us" },
  { key: "orders", href: routes.orders(), label: "My Orders" },
];

// Pages that ship their header/footer as static HTML (e.g. the homepage) are left
// untouched. Pages with empty placeholders still get them injected as before.
const header = document.getElementById("site-header");
const footer = document.getElementById("site-footer");

if (header && !header.hasChildNodes()) header.innerHTML = `
  <div class="container header-inner">
    <a href="${routes.home()}" class="logo">trendora</a>

    <nav class="main-nav" aria-label="Main">
      ${links
        .map((l) => `<a href="${l.href}" class="${l.key === page ? "active" : ""}">${l.label}</a>`)
        .join("")}
    </nav>

    <form class="search" action="${routes.shop()}" role="search">
      ${icon("search", 18)}
      <input type="search" name="q" placeholder="Search products" aria-label="Search products">
    </form>

    <a href="${routes.cart()}" class="cart-btn" aria-label="Cart">
      ${icon("cart", 20)}
      <span class="cart-count" data-cart-count hidden>0</span>
    </a>
  </div>`;

if (footer && !footer.hasChildNodes()) footer.innerHTML = `
  <div class="container footer-inner">
    <div>
      <a href="${routes.home()}" class="logo">trendora</a>
      <p>© ${new Date().getFullYear()} Trendora. All rights reserved.</p>
    </div>
    <nav class="footer-links" aria-label="Footer">
      <a href="${routes.about()}">About</a>
      <a href="${routes.orders()}">My Orders</a>
      <a href="${routes.cart()}">Cart</a>
      <a href="#">Privacy</a>
      <a href="#">Terms</a>
    </nav>
  </div>`;

document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
updateCartCount();

// add to cart btns
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-to-cart]");
  if (!btn) return;
  addToCart(Number(btn.dataset.addToCart));
  flash(btn, "Added ✓");
});
