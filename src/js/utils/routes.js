
// resolve url path create a direct url based on /pages/product for routes.product(1);
// directly get the product details instead of product.htmls?id=1
const resolve = (path) => new URL(path, import.meta.url);

const PAGES = {
    home: resolve("../../../index.html"),
    shop: resolve("../../pages/shop.html"),
    product: resolve("../../pages/product.html"),
    deals: resolve("../../pages/deals.html"),
    about: resolve("../../pages/about.html"),
    cart: resolve("../../pages/cart.html"),
    checkout: resolve("../../pages/checkout.html"),
    orderConfirmation: resolve("../../pages/order-confirmation.html"),
    orderDetails: resolve("../../pages/order-details.html"),
    orders: resolve("../../pages/orders.html"),
};

const withParams = (base, params = {}) => {
    const url = new URL(base);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
    return url.href;
};

export const routes = {
    home: () => PAGES.home.href,
    shop: (params) => withParams(PAGES.shop, params),
    product: (id) => withParams(PAGES.product, { id }),
    deals: () => PAGES.deals.href,
    about: () => PAGES.about.href,
    cart: () => PAGES.cart.href,
    checkout: () => PAGES.checkout.href,
    orderConfirmation: (id) => withParams(PAGES.orderConfirmation, { id }),
    orderDetails: (id) => withParams(PAGES.orderDetails, { id }),
    orders: () => PAGES.orders.href,
};