"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AlertTriangle, ClipboardList, Loader2, XCircle } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import type { Order, OrderStatus, Pagination as PaginationType } from "@/types";
import { inputClass } from "@/components/auth/styles";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/ui/Pagination";
import OrderCard from "./OrderCard";

type OrdersResponse = { orders: Order[]; pagination: PaginationType };

export default function MyOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState<OrdersResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);

  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const requestKey = `${page}|${status}|${reloadKey}`;
  const loading = settled?.key !== requestKey;
  const error = !loading ? (settled?.error ?? "") : "";

  useEffect(() => {
    const controller = new AbortController();
    const key = `${page}|${status}|${reloadKey}`;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) params.set("status", status);

    apiFetch<OrdersResponse>(`/api/orders/my?${params}`, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setSettled({ key, error: "" });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setSettled({
          key,
          error:
            err instanceof ApiError
              ? err.message
              : "Could not load your orders. Please try again.",
        });
      });

    return () => controller.abort();
  }, [page, status, reloadKey]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/orders/${cancelTarget._id}/cancel`, { method: "PATCH" });
      toast.success("Order cancelled successfully");
      setCancelTarget(null);

      // Go back one page if the last order of this page just left the filtered list
      if (status && (data?.orders.length ?? 0) === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel the order.");
      setCancelTarget(null);
      setReloadKey((value) => value + 1);
    } finally {
      setCancelling(false);
    }
  };

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  return (
    <>
      <PageHeader
        title="My Orders"
        subtitle={
          pagination
            ? `${pagination.total} order${pagination.total === 1 ? "" : "s"}`
            : "Track your orders and see your order history."
        }
        action={
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter orders by status"
            className={`${inputClass} w-full sm:w-56`}
          >
            <option value="">All orders</option>
            {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => (
              <option key={key} value={key}>
                {ORDER_STATUS_LABELS[key]}
              </option>
            ))}
          </select>
        }
      />

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
          <p className="mt-2 text-sm font-medium text-red-700">{error}</p>
          <button
            onClick={() => setReloadKey((value) => value + 1)}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* First load */}
      {!error && loading && !data && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!error && !loading && orders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <ClipboardList className="h-10 w-10" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-gray-900">
            {status ? "No orders with this status" : "No orders have been placed yet"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {status
              ? "Try another status or view all your orders."
              : "When you place an order, it will show up here."}
          </p>
          {status ? (
            <button
              onClick={() => setStatus("")}
              className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              View all orders
            </button>
          ) : (
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Start Shopping
            </Link>
          )}
        </div>
      )}

      {/* Orders */}
      {!error && orders.length > 0 && (
        <div className={`space-y-4 transition ${loading ? "opacity-50" : ""}`}>
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} onCancel={setCancelTarget} />
          ))}
        </div>
      )}

      {pagination && !error && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}

      {/* Cancel confirmation */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="h-6 w-6" />
            </span>
            <h2 id="cancel-title" className="mt-4 text-lg font-bold text-gray-900">
              Cancel this order?
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Order <span className="font-semibold">{cancelTarget.orderNumber}</span> from{" "}
              <span className="font-semibold">{cancelTarget.storeName}</span> will be cancelled.
              This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Keep order
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
              >
                {cancelling && <Loader2 className="h-4 w-4 animate-spin" />}
                {cancelling ? "Cancelling..." : "Cancel order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}