import type { Order, OrderStatus } from "@/types";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/orders";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

export function PaymentBadge({ status }: { status: Order["paymentStatus"] }) {
  const paid = status === "paid";
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
        paid ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
      }`}
    >
      {paid ? "Paid" : "Unpaid"}
    </span>
  );
}