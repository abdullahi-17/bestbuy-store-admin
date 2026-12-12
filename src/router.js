import AnalyticsView from "./views/AnalyticsView";
import OverviewView from "./views/OverviewView";
import { createWebHashHistory, createRouter } from "vue-router";
import OrderList from "./components/OrderList";
import OrderDetail from "./components/OrderDetail";
import ProductList from "./components/ProductList";
import ProductDetail from "./components/ProductDetail";
import ProductForm from "./components/ProductForm";

const routes = [
  { name: "Analytics", path: "/analytics", component: AnalyticsView },
  { name: "Overview", path: "/", component: OverviewView },
  { name: "Orders", path: "/orders", component: OrderList },
  { name: "Order details", path: "/order/:id", component: OrderDetail },
  { name: "Products", path: "/products", component: ProductList },
  { name: "Product details", path: "/product/:id", component: ProductDetail },
  { name: "Edit product", path: "/product/:id/edit", component: ProductForm },
  { name: "Add product", path: "/product/add", component: ProductForm },
];

const router = createRouter({
  // Keep page routes separate from the API paths served by Nginx.
  history: createWebHashHistory(),
  routes,
});

export default router;
