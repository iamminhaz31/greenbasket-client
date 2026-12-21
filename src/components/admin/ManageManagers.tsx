"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
  Search,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Pagination as PaginationType } from "@/types";
import type { ManagerRow } from "@/types/admin";
import { inputClass } from "@/components/auth/styles";
import Avatar from "@/components/layout/Avatar";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/ui/Pagination";

type ManagersResponse = {
  managers: ManagerRow[];
  pagination: PaginationType;
  counts: { all: number; active: number; inactive: number };
};

const TABS = [
  { value: "", label: "All", countKey: "all" as const },
  { value: "active", label: "Active", countKey: "active" as const },
  { value: "inactive", label: "Deactivated", countKey: "inactive" as const },
];

export default function ManageManagers() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState<ManagersResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<ManagerRow | null>(null);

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

    apiFetch<ManagersResponse>(`/api/admin/managers?${params}`, { signal: controller.signal })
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
            err instanceof ApiError ? err.message : "Could not load managers. Please try again.",
        });
      });

    return () => controller.abort();
  }, [page, status, debouncedSearch, reloadKey]);

  const managers = data?.managers ?? [];
  const pagination = data?.pagination;
  const counts = data?.counts;

  const setActive = async (manager: ManagerRow, isActive: boolean) => {
    setUpdatingId(manager._id);
    try {
      await apiFetch(`/api/admin/managers/${manager._id}/status`, {
        method: "PATCH",
        body: { isActive },
      });
      toast.success(
        isActive ? `${manager.name} has been activated` : `${manager.name} has been deactivated`
      );

      // The manager may leave the current tab after the change
      if (status && managers.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((value) => value + 1);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update the manager.");
      setReloadKey((value) => value + 1);
    } finally {
      setUpdatingId(null);
      setDeactivateTarget(null);
    }
  };

  const hasFilters = Boolean(status || debouncedSearch);

  return (
    <>
      <PageHeader
        title="Manage Store Managers"
        subtitle="Activate or deactivate store manager accounts."
      />

      {/* Status tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = status === tab.value;
          return (
            <button
              key={tab.label}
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
                {counts?.[tab.countKey] ?? 0}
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
          placeholder="Search by name or email"
          aria-label="Search managers"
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
        <div className="space-y-3 rounded-2xl border border-green-100 bg-white p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-11 w-11 animate-pulse rounded-full bg-gray-100" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-1/4 animate-pulse rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!error && !loading && managers.length === 0 && (
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Users className="h-10 w-10" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-gray-900">
            {hasFilters ? "No managers match your filters" : "No store managers yet"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {hasFilters
              ? "Try another status or a different search."
              : "People who register as Store Manager will show up here."}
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

      {/* Managers table */}
      {!error && managers.length > 0 && (
        <div
          className={`overflow-hidden rounded-2xl border border-green-100 bg-white transition ${
            loading ? "opacity-60" : ""
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-225 text-left text-sm">
              <thead className="bg-green-50 text-xs uppercase tracking-wide text-green-900">
                <tr>
                  <th className="px-4 py-3 font-semibold">Manager</th>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Products</th>
                  <th className="px-4 py-3 font-semibold">Orders</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {managers.map((manager) => (
                  <tr key={manager._id} className="hover:bg-green-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={manager.name} image={manager.image} className="h-11 w-11" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-900">{manager.name}</p>
                          <p className="truncate text-xs text-gray-600">{manager.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-800">
                      {manager.store ? (
                        manager.store.name
                      ) : (
                        <span className="text-gray-500">No store yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{manager.productCount}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{manager.orderCount}</td>
                    <td className="px-4 py-3 text-gray-700">{formatDate(manager.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          manager.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {manager.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        {manager.isActive ? (
                          <button
                            onClick={() => setDeactivateTarget(manager)}
                            disabled={updatingId === manager._id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-600 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => setActive(manager, true)}
                            disabled={updatingId === manager._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-green-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
                          >
                            {updatingId === manager._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            Activate
                          </button>
                        )}
                      </div>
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

      {/* Deactivate confirmation */}
      {deactivateTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivate-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Ban className="h-6 w-6" />
            </span>
            <h2 id="deactivate-title" className="mt-4 text-lg font-bold text-gray-900">
              Deactivate this manager?
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              <span className="font-semibold">{deactivateTarget.name}</span> will be logged out and
              will not be able to log in again. The products of their store will be hidden from
              customers until you activate the account.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeactivateTarget(null)}
                disabled={updatingId === deactivateTarget._id}
                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={() => setActive(deactivateTarget, false)}
                disabled={updatingId === deactivateTarget._id}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
              >
                {updatingId === deactivateTarget._id && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}