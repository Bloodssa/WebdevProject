
// resolve url path create a direct url based on /pages/product for routes.product(1);
// directly get the product details instead of product.htmls?id=1
const resolve = (path) => new URL(path, import.meta.url);

const PAGES = {
    home: resolve("../../index.html"),
    shop: resolve("../pages/shop.html"),
    product: resolve("../pages/product.html")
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
};