import type { OrderStatus } from "./index";

export type ManagerRow = {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  isActive: boolean;
  createdAt: string;
  store: { _id: string; name: string } | null;
  productCount: number;
  orderCount: number;
};

export type TransactionRow = {
  _id: string;
  orderNumber: string;
  transactionId: string | null;
  customerName: string;
  customerEmail: string;
  storeName: string;
  total: number;
  paymentMethod: "cod" | "online";
  paymentStatus: "paid" | "unpaid";
  paidAt: string | null;
  createdAt: string;
  status: OrderStatus;
};

export type TransactionSummary = {
  paid: { count: number; amount: number };
  unpaid: { count: number; amount: number };
};