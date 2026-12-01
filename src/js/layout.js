import { addToCart, updateCartCount } from "./cart.js";
import { flash, icon } from "./utils.js";

const page = document.body.dataset.page;

const links = [
  { key: "home", href: "./index.html", label: "Home" },
  { key: "shop", href: "./shop.html", label: "Shop" },
  { key: "deals", href: "./shop.html?sort=price-asc", label: "Deals" },
  { key: "contact", href: "#", label: "Contact" },
];

document.getElementById("site-header").innerHTML = `
  <div class="container header-inner">
    <a href="./index.html" class="logo">trendora</a>

    <nav class="main-nav" aria-label="Main">
      ${links
        .map((l) => `<a href="${l.href}" class="${l.key === page ? "active" : ""}">${l.label}</a>`)
        .join("")}
    </nav>

    <form class="search" action="./shop.html" role="search">
      ${icon("search", 18)}
      <input type="search" name="q" placeholder="Search products" aria-label="Search products">
    </form>

    <a href="#" class="cart-btn" aria-label="Cart">
      ${icon("cart", 20)}
      <span class="cart-count" data-cart-count hidden>0</span>
    </a>
  </div>`;

document.getElementById("site-footer").innerHTML = `
  <div class="container footer-inner">
    <div>
      <a href="./index.html" class="logo">trendora</a>
      <p>© ${new Date().getFullYear()} Trendora. All rights reserved.</p>
    </div>
    <nav class="footer-links" aria-label="Footer">
      <a href="#">About</a>
      <a href="#">Contact</a>
      <a href="#">Privacy</a>
      <a href="#">Terms</a>
    </nav>
  </div>`;

updateCartCount();

// add to cart btns
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-to-cart]");
  if (!btn) return;
  addToCart(Number(btn.dataset.addToCart));
  flash(btn, "Added ✓");
});
