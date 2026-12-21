"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CircleDollarSign, Clock, Receipt, Search } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate, formatPrice } from "@/lib/format";
import { PAYMENT_METHOD_LABELS } from "@/lib/orders";
import type { Pagination as PaginationType } from "@/types";
import type { TransactionRow, TransactionSummary } from "@/types/admin";
import { inputClass } from "@/components/auth/styles";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/ui/Pagination";
import { PaymentBadge } from "@/components/orders/Badges";

type TransactionsResponse = {
  transactions: TransactionRow[];
  pagination: PaginationType;
  summary: TransactionSummary;
};

export default function Transactions() {
  const [page, setPage] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState("");
  const [method, setMethod] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);

  const requestKey = `${page}|${paymentStatus}|${method}|${debouncedSearch}|${reloadKey}`;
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
    const key = `${page}|${paymentStatus}|${method}|${debouncedSearch}|${reloadKey}`;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (method) params.set("method", method);
    if (debouncedSearch) params.set("search", debouncedSearch);

    apiFetch<TransactionsResponse>(`/api/admin/transactions?${params}`, {
      signal: controller.signal,
    })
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
              : "Could not load transactions. Please try again.",
        });
      });

    return () => controller.abort();
  }, [page, paymentStatus, method, debouncedSearch, reloadKey]);

  const transactions = data?.transactions ?? [];
  const pagination = data?.pagination;
  const summary = data?.summary;
  const hasFilters = Boolean(paymentStatus || method || debouncedSearch);

  return (
    <>
      <PageHeader
        title="Payment Transactions"
        subtitle="Every payment made on GreenBasket."
      />

      {/* Summary */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-700 text-white">
            <CircleDollarSign className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-gray-600">Collected (paid)</p>
            <p className="text-2xl font-extrabold text-green-800">
              {summary ? formatPrice(summary.paid.amount) : "..."}
            </p>
            <p className="text-xs text-gray-500">
              {summary ? `${summary.paid.count} paid order${summary.paid.count === 1 ? "" : "s"}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white">
            <Clock className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm text-gray-600">Awaiting payment (unpaid)</p>
            <p className="text-2xl font-extrabold text-amber-700">
              {summary ? formatPrice(summary.unpaid.amount) : "..."}
            </p>
            <p className="text-xs text-gray-500">
              {summary
                ? `${summary.unpaid.count} unpaid order${summary.unpaid.count === 1 ? "" : "s"} (cancelled orders not counted)`
                : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-green-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order, transaction, customer or store"
            aria-label="Search transactions"
            className={`${inputClass} pl-10`}
          />
        </div>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by payment status"
          className={inputClass}
        >
          <option value="">All payment statuses</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by payment method"
          className={inputClass}
        >
          <option value="">All payment methods</option>
          <option value="cod">Cash on Delivery</option>
          <option value="online">Online Payment</option>
        </select>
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
        <div className="space-y-3 rounded-2xl border border-green-100 bg-white p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!error && !loading && transactions.length === 0 && (
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Receipt className="h-10 w-10" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-gray-900">
            {hasFilters ? "No transactions match your filters" : "No payment transactions yet"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {hasFilters
              ? "Try another status or a different search."
              : "Transactions appear here as soon as customers place orders."}
          </p>
          {hasFilters && (
            <button
              onClick={() => {
                setPaymentStatus("");
                setMethod("");
                setSearch("");
              }}
              className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Transactions table */}
      {!error && transactions.length > 0 && (
        <div
          className={`overflow-hidden rounded-2xl border border-green-100 bg-white transition ${
            loading ? "opacity-60" : ""
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-250 text-left text-sm">
              <thead className="bg-green-50 text-xs uppercase tracking-wide text-green-900">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((row) => (
                  <tr key={row._id} className="hover:bg-green-50/40">
                    <td className="px-4 py-3 font-mono text-xs text-gray-900">
                      {row.transactionId ?? (
                        <span className="font-sans text-gray-500">Not paid yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{row.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{row.customerName}</p>
                      <p className="text-xs text-gray-600">{row.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-800">{row.storeName}</td>
                    <td className="px-4 py-3 font-bold text-green-800">{formatPrice(row.total)}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {PAYMENT_METHOD_LABELS[row.paymentMethod] ?? row.paymentMethod}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentBadge status={row.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {formatDate(row.paidAt ?? row.createdAt)}
                      {row.paidAt && <span className="block text-xs text-gray-500">Paid on</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && !error && (
        <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}
    </>
  );
}