import "./layout.js";
import { products } from "./mocks/products.js";
import { formatPrice, renderRating, flash, icon } from "./utils.js";
import ProductCard from "./components/ProductCard.js";
import { addToCart } from "./cart.js";

const root = document.getElementById("product-root");
const id = Number(new URLSearchParams(location.search).get("id"));
const product = products.find((p) => p.id === id);

if (!product) {
  root.innerHTML = `
    <div class="empty-state" style="margin-top:48px">
      <h1>Product not found</h1>
      <p class="muted">The product you're looking for doesn't exist or was removed.</p>
      <a href="./shop.html" class="btn btn-primary">Back to shop</a>
    </div>`;
} else {
  renderProduct(product);
}

function getRelated(p, limit = 4) {
  const same = products.filter((x) => x.category === p.category && x.id !== p.id);
  const others = products.filter((x) => x.category !== p.category);
  return [...same, ...others].slice(0, limit);
}

function renderProduct(p) {
  document.title = `${p.name} | Trendora`;

  const gallery = [p.image, p.image, p.image, p.image]; // TODO; CHANGE REAL IMAGES
  const colors = [
    { name: "Black", hex: "#111111" },
    { name: "Gray", hex: "#a3a8a5" },
    { name: "Mint", hex: "#b9e8c8" },
    { name: "Navy", hex: "#1e3a5f" },
  ];
  const monthly = p.price / 6;

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="./index.html">Home</a><span>/</span>
      <a href="./shop.html">Shop</a><span>/</span>
      <a href="./shop.html?category=${encodeURIComponent(p.category)}">${p.category}</a><span>/</span>
      <span aria-current="page">${p.name}</span>
    </nav>

    <section class="product-detail">
      <div class="gallery">
        <div class="gallery-main">
          <img id="main-image" src="${p.image}" alt="${p.name}">
        </div>
        <div class="gallery-thumbs">
          ${gallery
            .map(
              (src, i) => `
            <button type="button" class="thumb ${i === 0 ? "active" : ""}" data-src="${src}" aria-label="View image ${i + 1}">
              <img src="${src}" alt="">
            </button>`
            )
            .join("")}
        </div>
      </div>

      <div class="product-info">
        <span class="chip">${p.category}</span>
        <h1>${p.name}</h1>
        <p class="muted">${p.description}</p>
        <div class="rating-row">${renderRating(p.rating)} <span class="muted small">· 121 reviews</span></div>

        <hr>

        <div class="price-block">
          <p class="price-lg">${formatPrice(p.price)}</p>
          <p class="installment">or ${formatPrice(monthly)}/month · <strong>6 months financing</strong></p>
        </div>

        <hr>

        <fieldset class="option-group">
          <legend>Choose a color: <span class="muted" id="color-name">${colors[0].name}</span></legend>
          <div class="swatches">
            ${colors
              .map(
                (c, i) => `
              <label class="swatch" style="--swatch:${c.hex}">
                <input type="radio" name="color" value="${c.name}" ${i === 0 ? "checked" : ""}>
                <span class="sr-only">${c.name}</span>
              </label>`
              )
              .join("")}
          </div>
        </fieldset>

        <hr>

        <div class="qty-row">
          <div class="qty">
            <button type="button" id="qty-dec" aria-label="Decrease quantity">−</button>
            <input type="number" id="qty" value="1" min="1" max="${p.stock}" readonly aria-label="Quantity">
            <button type="button" id="qty-inc" aria-label="Increase quantity">+</button>
          </div>
          <p class="small">
            Only <strong class="text-coral">${p.stock} items</strong> left!<br>
            <span class="muted">Don't miss it</span>
          </p>
        </div>

        <div class="actions">
          <button type="button" class="btn btn-primary" id="buy-now">Buy now</button>
          <button type="button" class="btn btn-soft" id="add-cart">${icon("cart", 18)} Add to cart</button>
        </div>

        <div class="info-box">
          <div class="info-row">
            <span class="info-icon">${icon("truck", 20)}</span>
            <div>
              <strong>Free delivery</strong>
              <p class="muted small">Enter your postal code for delivery availability</p>
            </div>
          </div>
          <div class="info-row">
            <span class="info-icon">${icon("returnBox", 20)}</span>
            <div>
              <strong>Return delivery</strong>
              <p class="muted small">Free 30-day delivery returns.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="tabs-section">
      <div class="tabs" role="tablist">
        <button type="button" class="tab" role="tab" data-tab="description" aria-selected="true">Description</button>
        <button type="button" class="tab" role="tab" data-tab="details" aria-selected="false">Details</button>
        <button type="button" class="tab" role="tab" data-tab="reviews" aria-selected="false">Reviews</button>
      </div>
      <div class="tab-panel" role="tabpanel" id="tab-panel"></div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>You may also like</h2>
          <p>More from ${p.category} and beyond</p>
        </div>
        <a href="./shop.html?category=${encodeURIComponent(p.category)}" class="see-all">View more ${icon("arrow", 16)}</a>
      </div>
      <div class="product-grid">${getRelated(p).map(ProductCard).join("")}</div>
    </section>`;

  wireEvents(p);
}

function wireEvents(p) {
  // Gallery
  const mainImg = document.getElementById("main-image");
  document.querySelectorAll(".thumb").forEach((thumb) =>
    thumb.addEventListener("click", () => {
      document.querySelector(".thumb.active")?.classList.remove("active");
      thumb.classList.add("active");
      mainImg.src = thumb.dataset.src;
    })
  );

  // Color
  document.querySelectorAll('input[name="color"]').forEach((input) =>
    input.addEventListener("change", () => {
      document.getElementById("color-name").textContent = input.value;
    })
  );

  // Quantity
  const qty = document.getElementById("qty");
  const dec = document.getElementById("qty-dec");
  const inc = document.getElementById("qty-inc");
  const setQty = (n) => {
    qty.value = Math.min(Math.max(n, 1), p.stock);
    dec.disabled = Number(qty.value) <= 1;
    inc.disabled = Number(qty.value) >= p.stock;
  };
  dec.addEventListener("click", () => setQty(Number(qty.value) - 1));
  inc.addEventListener("click", () => setQty(Number(qty.value) + 1));
  setQty(1);

  // Cart
  const addBtn = document.getElementById("add-cart");
  addBtn.addEventListener("click", () => {
    addToCart(p.id, Number(qty.value));
    flash(addBtn, "Added ✓");
  });
  document.getElementById("buy-now").addEventListener("click", () => {
    addToCart(p.id, Number(qty.value));
    alert("Added to cart. Checkout coming soon!");
  });

  // Tabs
  const tabContent = {
    description: `
      <p>${p.description}</p>
      <p>Built for everyday use with quality materials and a clean, minimal design that fits any setup.</p>`,
    details: `
      <dl class="spec-list">
        <dt>Category</dt><dd>${p.category}</dd>
        <dt>Product ID</dt><dd>#${String(p.id).padStart(4, "0")}</dd>
        <dt>Rating</dt><dd>${p.rating} / 5</dd>
        <dt>Stock</dt><dd>${p.stock} units available</dd>
      </dl>`,
    reviews: `
      <p>${renderRating(p.rating)} <span class="muted">out of 5</span></p>
      <p class="muted">No written reviews yet. Be the first to review this product.</p>`,
  };

  const panel = document.getElementById("tab-panel");
  const tabs = document.querySelectorAll(".tab");
  const showTab = (name) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.tab === name));
    panel.innerHTML = tabContent[name];
  };
  tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));
  showTab("description");
}
