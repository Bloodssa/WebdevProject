import { routes } from "../utils/routes.js";

const asset = (file) => new URL(`../../assets/images/${file}`, import.meta.url).href;

// Hero slider images — add more image entries here anytime.
export const heroSlides = [
    { image: asset("hero.webp"), alt: "Trendora featured collection" },
    { image: asset("hero-1.jpg"), alt: "Wireless headphones showcase" },
    { image: asset("hero-2.jpg"), alt: "Minimalist wrist watch showcase" },
];

// Category -> photo. Categories without an entry fall back to an icon.
export const categoryImages = {
    Gadgets: asset("category/gadgets.jpg"),
    Clothing: asset("category/apparel.jpg"),
    Footwear: asset("category/footwear.webp"),
    Bags: asset("category/bag.webp"),
    Accessories: asset("category/acc.webp"),
    Gaming: asset("category/graphics.webp"),
};

// category to redirect in brands
export const brands = [
    { name: "Auralux", category: "Gadgets" },
    { name: "Keyforge", category: "Gadgets" },
    { name: "Threadly", category: "Clothing" },
    { name: "Denimo", category: "Clothing" },
    { name: "Stridewell", category: "Footwear" },
    { name: "Packhaus", category: "Bags" },
    { name: "Tempo", category: "Accessories" },
    { name: "FrameForge", category: "Gaming" },
];

export const popularCategory = "Gadgets";

export const promos = [
    {
        theme: "banner-green",
        title: "Daily deals",
        text: "Fresh discounts on gadgets and essentials, updated every day.",
        cta: "Shop deals",
        href: routes.shop({ sort: "price-asc" }),
        image: asset("Watch.png"),
    },
    {
        theme: "banner-purple",
        title: "Free delivery vouchers",
        text: "Free delivery on orders over ₱1,500. Use them before they expire.",
        cta: "Start shopping",
        href: routes.shop(),
        icon: "ticket",
    },
    {
        theme: "banner-coral",
        title: "Step into savings",
        text: "Running shoes and more footwear, picked for comfort.",
        cta: "Shop footwear",
        href: routes.shop({ category: "Footwear" }),
        image: asset("Shoe.png"),
    },
];

export const features = [
    { icon: "truck", title: "Fast delivery", text: "Quick and reliable shipping to your door." },
    { icon: "headset", title: "24/7 support", text: "Help whenever you need it, day or night." },
    { icon: "tag", title: "Great deals", text: "Unbeatable prices on top products." },
    { icon: "shield", title: "Quality products", text: "100% genuine, high-standard items." },
    { icon: "returnBox", title: "Easy returns", text: "Free 30-day returns on eligible items." },
];