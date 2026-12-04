import "./layout.js";
import { products } from "./mocks/products.js";
import { features, promos, brands, categoryImages, popularCategory } from "./mocks/homepage.js";
import { mount } from "./utils.js";
import { routes } from "./routes.js";
import SectionHeader from "./components/SectionHeader.js";
import CategoryCard from "./components/CategoryCard.js";
import ProductGrid from "./components/ProductGrid.js";
import BrandCard from "./components/BrandCard.js";
import FilterTabs from "./components/FilterTabs.js";
import PromoCard from "./components/PromoCard.js";
import FeatureCard from "./components/FeatureCard.js";

// map categories into objects to directly pass to the components
const categoryNames = [...new Set(products.map((p) => p.category))];
const categories = categoryNames.map((name) => ({
  name,
  count: products.filter((p) => p.category === name).length,
  image: categoryImages[name]
}));

const byRating = (list) => [...list].sort((a, b) => b.rating - a.rating);
const newest = [...products].sort((a, b) => b.id - a.id);

const recommended = byRating(products).slice(0, 4);
const popular = byRating(products.filter((p) => p.category === popularCategory)).slice(0, 4);
const getNewArrivals = (category) =>
  (category === "All" ? newest : newest.filter((p) => p.category === category)).slice(0, 8);

// ---- Render: each section writes once into its own placeholder ----------
// The header, footer and page shell are never touched.
mount("category-head", SectionHeader({ title: "Explore our categories", subtitle: "Browse by what you need", link: { href: routes.shop(), label: "View all" } }));
mount("category-grid", categories.map(CategoryCard).join(""));

mount("recommended-head", SectionHeader({ title: "Recommended for you", subtitle: "Top-rated picks from our customers", link: { href: routes.shop({ sort: "rating" }), label: "View all" } }));
mount("recommended-grid", ProductGrid(recommended));

mount("brands-head", SectionHeader({ title: "Shop by brand", subtitle: "Find your favorites" }));
mount("brand-grid", brands.map(BrandCard).join(""));

mount("arrivals-head", SectionHeader({ title: "New arrivals", subtitle: "Just added to the store", link: { href: routes.shop(), label: "View all" } }));
mount("arrivals-tabs", FilterTabs(["All", ...categoryNames]));
mount("arrivals-grid", ProductGrid(getNewArrivals("All")));

mount("promo-grid", promos.map(PromoCard).join(""));

mount("popular-head", SectionHeader({ title: `Popular in ${popularCategory}`, subtitle: "Customer favorites", link: { href: routes.shop({ category: popularCategory }), label: "View all" } }));
mount("popular-grid", ProductGrid(popular));

mount("why-head", SectionHeader({ title: "Why shop with us?", subtitle: "What you can count on with every order" }));
mount("features", features.map(FeatureCard).join(""));

// Only the pressed state and the grid's contents change; nothing else re-renders.
const arrivalsTabs = document.getElementById("arrivals-tabs");
const arrivalsGrid = document.getElementById("arrivals-grid");

arrivalsTabs?.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-filter]");
  if (!tab || tab.getAttribute("aria-pressed") === "true") return;

  arrivalsTabs.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
  tab.setAttribute("aria-pressed", "true");
  arrivalsGrid.innerHTML = ProductGrid(getNewArrivals(tab.dataset.filter));
});