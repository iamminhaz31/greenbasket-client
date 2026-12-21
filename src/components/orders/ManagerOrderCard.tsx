"use client";

import { useState } from "react";
import { ChevronDown, Loader2, MapPin, Phone, User, XCircle } from "lucide-react";
import type { Order, OrderStatus } from "@/types";
import { formatDate, formatDateTime, formatPrice } from "@/lib/format";
import {
  MANAGER_NEXT_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  STATUS_ACTION_LABELS,
} from "@/lib/orders";
import ProductImage from "@/components/products/ProductImage";
import { PaymentBadge, StatusBadge } from "./Badges";

type ManagerOrderCardProps = {
  order: Order;
  updating: boolean;
  onAdvance: (order: Order, status: OrderStatus) => void;
  onCancel: (order: Order) => void;
};

export default function ManagerOrderCard({
  order,
  updating,
  onAdvance,
  onCancel,
}: ManagerOrderCardProps) {
  const [open, setOpen] = useState(false);

  const next = MANAGER_NEXT_STATUSES[order.status];
  const forwardStatuses = next.filter((status) => status !== "cancelled");
  const canCancel = next.includes("cancelled");

  return (
    <article className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
      <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_0.8fr_auto] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Order</p>
          <p className="font-bold text-gray-900">{order.orderNumber}</p>
          <p className="text-xs text-gray-600">{formatDate(order.createdAt)}</p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Customer</p>
          <p className="flex items-center gap-1.5 font-semibold text-gray-900">
            <User className="h-4 w-4 shrink-0 text-green-700" />
            <span className="truncate">{order.customerName}</span>
          </p>
          <p className="text-xs text-gray-600">
            {order.items.length} item{order.items.length === 1 ? "" : "s"}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Total</p>
          <p className="text-lg font-extrabold text-green-800">{formatPrice(order.total)}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-1 lg:flex-col lg:items-end">
          <StatusBadge status={order.status} />
          <PaymentBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/60 px-5 py-3">
        <button
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-700 hover:underline"
        >
          {open ? "Hide details" : "View details"}
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </button>

        {(forwardStatuses.length > 0 || canCancel) && (
          <div className="flex flex-wrap items-center gap-2">
            {forwardStatuses.map((status) => (
              <button
                key={status}
                onClick={() => onAdvance(order, status)}
                disabled={updating}
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {STATUS_ACTION_LABELS[status] ?? ORDER_STATUS_LABELS[status]}
              </button>
            ))}
            {canCancel && (
              <button
                onClick={() => onCancel(order)}
                disabled={updating}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-600 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <XCircle className="h-4 w-4" />
                Cancel Order
              </button>
            )}
          </div>
        )}
      </div>

      {open && (
        <div className="space-y-6 border-t border-gray-100 p-5">
          <ul className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="absolute inset-0 h-full w-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-600">
                    {formatPrice(item.finalPrice)} / {item.unit} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-bold text-gray-900">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>

          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-900">
                <MapPin className="h-4 w-4 text-green-700" />
                Deliver to
              </h3>
              <p className="mt-2 text-sm font-semibold text-gray-900">{order.delivery.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-700">
                <Phone className="h-3.5 w-3.5" />
                {order.delivery.phone}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm text-gray-700">
                {order.delivery.address}
              </p>
              <p className="mt-2 text-xs text-gray-500">Account: {order.customerEmail}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-900">Payment</h3>
              <p className="mt-2 text-sm text-gray-700">
                {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}
              </p>
              {order.transactionId && (
                <p className="text-xs text-gray-500">Transaction: {order.transactionId}</p>
              )}
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-600">Subtotal</dt>
                  <dd>{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Discount</dt>
                  <dd className="text-green-700">- {formatPrice(order.discount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-600">Delivery</dt>
                  <dd>{order.deliveryCharge === 0 ? "Free" : formatPrice(order.deliveryCharge)}</dd>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-1.5 font-bold">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>

            <div>
              <h3 className="text-sm font-bold text-gray-900">Status history</h3>
              <ul className="mt-2 space-y-2">
                {order.statusHistory.map((entry, i) => (
                  <li key={`${entry.status}-${i}`} className="text-sm">
                    <span className="font-semibold text-gray-900">
                      {ORDER_STATUS_LABELS[entry.status]}
                    </span>
                    <span className="block text-xs text-gray-600">{formatDateTime(entry.at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}