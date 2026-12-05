import { addToCart, updateCartCount } from "../services/cartService.js";
import { flash } from "./utils.js";
import { routes } from "./routes.js";

// Headers are now static HTML in every page.
// Pages with an empty footer placeholder still receive the shared footer markup.
const footer = document.getElementById("site-footer");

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

// Delegated add-to-cart handler
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-to-cart]");
  if (!btn) return;
  addToCart(Number(btn.dataset.addToCart));
  flash(btn, "Added ✓");
});
