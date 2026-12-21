"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AlertTriangle, ClipboardList, Loader2, Search, XCircle } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import type { Order, OrderStatus, Pagination as PaginationType } from "@/types";
import { inputClass } from "@/components/auth/styles";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/ui/Pagination";
import ManagerOrderCard from "./ManagerOrderCard";

type OrdersResponse = {
  orders: Order[];
  pagination: PaginationType;
  counts: Record<string, number>;
  store: { _id: string; name: string };
};

const TABS = [
  { value: "", label: "All" },
  ...(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => ({
    value: key,
    label: ORDER_STATUS_LABELS[key],
  })),
];

export default function ManageOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState<OrdersResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const requestKey = `${page}|${status}|${debouncedSearch}|${reloadKey}`;
  const loading = settled?.key !== requestKey;
  const error = !loading ? (settled?.error ?? "") : "";

  // Wait a moment after typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const key = `${page}|${status}|${debouncedSearch}|${reloadKey}`;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) params.set("status", status);
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<OrdersResponse>(`/api/manager/orders?${params}`, { signal: controller.signal })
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
            err instanceof ApiError ? err.message : "Could not load orders. Please try again.",
        });
      });

    return () => controller.abort();
  }, [page, status, debouncedSearch, reloadKey]);

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;
  const counts = data?.counts ?? {};

  // After a status change the order may leave the current tab
  const refreshAfterChange = () => {
    if (status && orders.length === 1 && page > 1) {
      setPage(page - 1);
    } else {
      setReloadKey((value) => value + 1);
    }
  };

  const changeStatus = async (order: Order, next: OrderStatus) => {
    setUpdatingId(order._id);
    try {
      await apiFetch(`/api/manager/orders/${order._id}/status`, {
        method: "PATCH",
        body: { status: next },
      });
      toast.success(`${order.orderNumber} is now ${ORDER_STATUS_LABELS[next]}`);
      refreshAfterChange();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update the order.");
      setReloadKey((value) => value + 1);
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    await changeStatus(cancelTarget, "cancelled");
    setCancelling(false);
    setCancelTarget(null);
  };

  const hasFilters = Boolean(status || debouncedSearch);

  return (
    <>
      <PageHeader
        title="Manage Orders"
        subtitle={
          data
            ? `${data.store.name} · ${counts.all ?? 0} order${(counts.all ?? 0) === 1 ? "" : "s"}`
            : "Orders placed at your store."
        }
      />

      {/* Status tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = status === tab.value;
          const count = tab.value === "" ? (counts.all ?? 0) : (counts[tab.value] ?? 0);
          return (
            <button
              key={tab.value || "all"}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                active
                  ? "border-green-700 bg-green-700 text-white"
                  : "border-gray-300 bg-white text-gray-700 hover:border-green-500 hover:bg-green-50"
              }`}
            >
              {tab.label}
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs font-bold ${
                  active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-700"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order number, customer name or phone"
          aria-label="Search orders"
          className={`${inputClass} pl-10`}
        />
      </div>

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
            {hasFilters ? "No orders match your filters" : "No orders yet"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {hasFilters
              ? "Try another status or a different search."
              : "When a customer orders from your store, it will show up here."}
          </p>
          {hasFilters && (
            <button
              onClick={() => {
                setStatus("");
                setSearch("");
              }}
              className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Orders */}
      {!error && orders.length > 0 && (
        <div className={`space-y-4 transition ${loading ? "opacity-50" : ""}`}>
          {orders.map((order) => (
            <ManagerOrderCard
              key={order._id}
              order={order}
              updating={updatingId === order._id}
              onAdvance={changeStatus}
              onCancel={setCancelTarget}
            />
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
          aria-labelledby="manager-cancel-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <XCircle className="h-6 w-6" />
            </span>
            <h2 id="manager-cancel-title" className="mt-4 text-lg font-bold text-gray-900">
              Cancel this order?
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Order <span className="font-semibold">{cancelTarget.orderNumber}</span> from{" "}
              <span className="font-semibold">{cancelTarget.customerName}</span> will be
              cancelled and the stock of its products will be added back.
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
                onClick={confirmCancel}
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