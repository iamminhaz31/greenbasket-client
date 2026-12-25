"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { AlertTriangle, Loader2, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { CATEGORIES, LOW_STOCK_LIMIT } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import type { Pagination as PaginationType, Product, Store } from "@/types";
import { inputClass } from "@/components/auth/styles";
import Pagination from "@/components/ui/Pagination";
import PageHeader from "./PageHeader";

type ListResponse = {
  products: Product[];
  pagination: PaginationType;
  store: Store;
};

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
        Out of stock
      </span>
    );
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return (
      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
        Low stock
      </span>
    );
  }
  return (
    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
      In stock
    </span>
  );
}

export default function MyStoreProducts() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [data, setData] = useState<ListResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const requestKey = `${page}|${debouncedSearch}|${category}|${status}|${reloadKey}`;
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
    const key = `${page}|${debouncedSearch}|${category}|${status}|${reloadKey}`;
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (category) params.set("category", category);
    if (status) params.set("status", status);

    apiFetch<ListResponse>(`/api/manager/products?${params}`, { signal: controller.signal })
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
              : "Could not load your products. Please try again.",
        });
      });

    return () => controller.abort();
  }, [page, debouncedSearch, category, status, reloadKey]);

  const products = data?.products ?? [];
  const pagination = data?.pagination;
  const store = data?.store;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/manager/products/${deleteTarget._id}`, { method: "DELETE" });
      toast.success("Product deleted successfully");
      setDeleteTarget(null);

      // Go back one page if the last item of this page was deleted
      if (products.length === 1 && page > 1) setPage(page - 1);
      else setReloadKey((value) => value + 1);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete the product.");
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(debouncedSearch || category || status);

  return (
    <>
      <PageHeader
        title="My Store"
        subtitle={
          store
            ? `${store.name} · ${pagination?.total ?? 0} product${pagination?.total === 1 ? "" : "s"}`
            : "Manage the products of your store."
        }
        action={
          <Link
            href="/dashboard/add-product"
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        }
      />

      {/* Filters */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-green-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or description"
            className={`${inputClass} pl-10`}
            aria-label="Search products"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className={inputClass}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={inputClass}
          aria-label="Filter by stock status"
        >
          <option value="">All stock levels</option>
          <option value="available">Available</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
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

      {/* Loading skeleton */}
      {!error && loading && !data && (
        <div className="space-y-3 rounded-2xl border border-green-100 bg-white p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-14 w-14 animate-pulse rounded-xl bg-gray-100" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-1/4 animate-pulse rounded bg-gray-100" />
              </div>
              <div className="hidden h-8 w-24 animate-pulse rounded bg-gray-100 sm:block" />
            </div>
          ))}
        </div>
      )}

      {/* Empty states */}
      {!error && !loading && products.length === 0 && (
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
            <Package className="h-8 w-8" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-gray-900">
            {hasFilters ? "No products match your filters" : "No products in your store yet"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {hasFilters
              ? "Try a different search or clear the filters."
              : "Add your first product and customers will be able to buy it."}
          </p>
          {!hasFilters && (
            <Link
              href="/dashboard/add-product"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          )}
        </div>
      )}

      {/* Products table */}
      {!error && products.length > 0 && (
        <div
          className={`overflow-hidden rounded-2xl border border-green-100 bg-white transition ${
            loading ? "opacity-60" : ""
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="bg-green-50 text-xs uppercase tracking-wide text-green-900">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-green-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 shrink-0 rounded-xl bg-gray-100 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-600">{product.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900">
                        {formatPrice(product.finalPrice)}
                        <span className="ml-1 text-xs font-normal text-gray-500">
                          / {product.unit}
                        </span>
                      </p>
                      {product.discountPrice !== null && (
                        <p className="text-xs text-gray-500">
                          <span className="line-through">{formatPrice(product.price)}</span>
                          <span className="ml-1 font-semibold text-orange-700">
                            {product.discountPercent}% off
                          </span>
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">{product.stock}</td>
                    <td className="px-4 py-3">
                      <StockBadge stock={product.stock} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/dashboard/products/${product._id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-green-700 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-600 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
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
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onChange={setPage}
        />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 className="h-6 w-6" />
            </span>
            <h2 id="delete-title" className="mt-4 text-lg font-bold text-gray-900">
              Delete this product?
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              <span className="font-semibold">{deleteTarget.name}</span> will be removed from
              your store. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-70"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}