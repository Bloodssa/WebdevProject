import "./layout.js";
import { products } from "./mocks/products.js";
import { productCard, icon, categoryIcon } from "./utils.js";

// Feature strip
const features = [
  { icon: "truck", title: "Fast delivery", text: "Quick and reliable shipping to your door" },
  { icon: "headset", title: "24/7 support", text: "Help whenever you need it" },
  { icon: "tag", title: "Great deals", text: "Unbeatable prices on top products" },
  { icon: "shield", title: "Quality products", text: "100% genuine, high-standard items" },
];

document.getElementById("features").innerHTML = features
  .map(
    (f) => `
    <div class="feature">
      <span class="feature-icon">${icon(f.icon, 20)}</span>
      <div>
        <h3>${f.title}</h3>
        <p>${f.text}</p>
      </div>
    </div>`
  )
  .join("");

// Categories
const categories = [...new Set(products.map((p) => p.category))];

document.getElementById("category-grid").innerHTML = categories
  .map((c) => {
    const count = products.filter((p) => p.category === c).length;
    return `
      <a class="category-card" href="./shop.html?category=${encodeURIComponent(c)}">
        <span class="category-icon">${categoryIcon(c)}</span>
        <span class="category-name">${c}</span>
        <span class="category-count">${count} items</span>
      </a>`;
  })
  .join("");

// Promos
const promos = [
  {
    theme: "promo-lavender",
    title: "Daily deals",
    text: "Fresh discounts on gadgets and essentials, updated every day.",
    href: "./shop.html?sort=price-asc",
    icon: "tag",
  },
  {
    theme: "promo-mint",
    title: "Vouchers",
    text: "Free delivery on orders over ₱1,500. Use them before they expire.",
    href: "./shop.html",
    icon: "ticket",
  },
];

document.getElementById("promo-grid").innerHTML = promos
  .map(
    (p) => `
    <a class="promo-card ${p.theme}" href="${p.href}">
      <div>
        <h3>${p.title}</h3>
        <p>${p.text}</p>
      </div>
      <span class="promo-icon">${icon(p.icon, 40)}</span>
    </a>`
  )
  .join("");

// Top rated products
document.getElementById("see-all-top").insertAdjacentHTML("beforeend", icon("arrow", 16));

const featured = [...products].sort((a, b) => b.rating - a.rating).slice(0, 8);
document.getElementById("featured-grid").innerHTML = featured.map(productCard).join("");
