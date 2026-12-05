import { getCustomers } from "./authService.js";
import { getInventoryItems, LOW_STOCK_THRESHOLD } from "./inventoryService.js";
import { getOrders } from "./orderService.js";
import { getProducts } from "./productService.js";

export function getDashboardMetrics() {
  const products = getProducts({ includeInactive: true });
  const orders = getOrders();
  const customers = getCustomers();
  const inventory = getInventoryItems(LOW_STOCK_THRESHOLD);

  const pendingOrders = orders.filter((o) => o.status === "pending");
  const completedOrders = orders.filter(
    (o) => o.status === "delivered" || o.payment?.status === "paid"
  );
  const simulatedSales = completedOrders.reduce(
    (sum, o) => sum + (Number(o.pricing?.total) || 0),
    0
  );

  const lowStockItems = inventory.filter(
    (i) => i.stockStatus.key === "low_stock" || i.stockStatus.key === "out_of_stock"
  );

  return {
    totalProducts: products.length,
    activeProducts: products.filter((p) => p.status !== "inactive").length,
    totalOrders: orders.length,
    pendingOrdersCount: pendingOrders.length,
    totalCustomers: customers.length,
    lowStockCount: lowStockItems.length,
    lowStockItems: lowStockItems.slice(0, 6),
    recentOrders: orders.slice(0, 5),
    simulatedSales,
    completedOrdersCount: completedOrders.length,
  };
}

export function getCustomersWithStats() {
  const customers = getCustomers();
  const orders = getOrders();

  return customers.map((c) => {
    const customerOrders = orders.filter(
      (o) =>
        o.customerId === c.id ||
        (o.customerEmail && o.customerEmail.toLowerCase() === c.email.toLowerCase())
    );
    return {
      ...c,
      totalOrders: customerOrders.length,
      orders: customerOrders,
    };
  });
}
