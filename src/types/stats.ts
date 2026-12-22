import type { OrderStatus } from "./index";

export type StatusCount = { status: OrderStatus; count: number };

export type DailyPoint = { date: string; label: string; orders: number; revenue: number };

export type OrderSummary = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  cancelled: number;
};

export type AdminStats = {
  totals: {
    customers: number;
    managers: number;
    stores: number;
    products: number;
    orders: number;
    pendingOrders: number;
    deliveredOrders: number;
    revenue: number;
  };
  statusBreakdown: StatusCount[];
  daily: DailyPoint[];
  topStores: { storeId: string; storeName: string; orders: number; sales: number }[];
};

export type ManagerStats = {
  store: { _id: string; name: string };
  products: { total: number; available: number; low: number; out: number };
  orders: OrderSummary;
  sales: number;
  statusBreakdown: StatusCount[];
  daily: DailyPoint[];
  topProducts: { productId: string; name: string; quantity: number; sales: number }[];
};

export type CustomerStats = {
  orders: OrderSummary;
  totalSpent: number;
  statusBreakdown: StatusCount[];
  monthly: { key: string; label: string; orders: number; spent: number }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    storeName: string;
    total: number;
    status: OrderStatus;
    paymentStatus: "paid" | "unpaid";
    createdAt: string;
  }[];
};