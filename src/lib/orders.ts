import type { OrderStatus } from "@/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  ready_for_delivery: "Ready for Delivery",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  ready_for_delivery: "bg-indigo-100 text-indigo-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

// A customer can cancel only before the store starts the delivery
export const CANCELLABLE_STATUSES: OrderStatus[] = ["pending", "confirmed"];

// Which status a store manager can move an order to (same rules as the server)
export const MANAGER_NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["ready_for_delivery", "cancelled"],
  ready_for_delivery: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

// Text of the button that moves an order forward
export const STATUS_ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  confirmed: "Confirm Order",
  ready_for_delivery: "Mark Ready for Delivery",
  out_for_delivery: "Mark Out for Delivery",
  delivered: "Mark as Delivered",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  online: "Online Payment",
};