import { routes } from "../routes.js";

const asset = (file) => new URL(`../../assets/images/${file}`, import.meta.url).href;

// Category -> photo. Categories without an entry fall back to an icon.
export const categoryImages = {
    Electronics: asset("headphones.png"),
    Clothing: asset("Polo.png"),
    Footwear: asset("Shoe.png"),
    Bags: asset("Bagpack.png"),
    Accessories: asset("Watch.png"),
};

// category to redirect in brands
export const brands = [
    { name: "Auralux", category: "Electronics" },
    { name: "Keyforge", category: "Electronics" },
    { name: "Threadly", category: "Clothing" },
    { name: "Denimo", category: "Clothing" },
    { name: "Stridewell", category: "Footwear" },
    { name: "Packhaus", category: "Bags" },
    { name: "Tempo", category: "Accessories" },
    { name: "Hearthly", category: "Home & Living" },
];

export const popularCategory = "Electronics";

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