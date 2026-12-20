"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { AlertTriangle, Package, Search, X } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import type { Pagination as PaginationType, Product } from "@/types";
import { inputClass } from "@/components/auth/styles";
import Pagination from "@/components/ui/Pagination";
import ProductCard from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { productGridClass } from "@/components/products/grid";

type ProductsResponse = { products: Product[]; pagination: PaginationType };

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "discount", label: "Biggest discount" },
  { value: "name", label: "Name: A to Z" },
];

const priceInputClass =
  "w-28 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20";

export default function ShopClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Every filter lives in the URL, so reload and back button keep working
  const urlSearch = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const inStock = searchParams.get("inStock") === "true";
  const onSale = searchParams.get("onSale") === "true";
  const queryString = searchParams.toString();

  const [searchText, setSearchText] = useState(urlSearch);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  // Keep the inputs in sync when the URL changes from outside (e.g. "Clear all")
  const filterKey = `${urlSearch}|${minPrice}|${maxPrice}`;
  const [syncedKey, setSyncedKey] = useState(filterKey);
  if (syncedKey !== filterKey) {
    setSyncedKey(filterKey);
    setSearchText(urlSearch);
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }

  const [data, setData] = useState<ProductsResponse | null>(null);
  const [settled, setSettled] = useState<{ key: string; error: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const requestKey = `${queryString}#${reloadKey}`;
  const loading = settled?.key !== requestKey;
  const error = !loading ? (settled?.error ?? "") : "";

  useEffect(() => {
    const controller = new AbortController();
    const key = `${queryString}#${reloadKey}`;
    const params = new URLSearchParams(queryString);
    params.set("limit", "12");

    apiFetch<ProductsResponse>(`/api/products?${params}`, {
      auth: false,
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
              : "Could not load products. Please try again.",
        });
      });

    return () => controller.abort();
  }, [queryString, reloadKey]);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const updateParams = (changes: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    // Any filter change goes back to the first page
    if (!("page" in changes)) params.delete("page");

    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearchText(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParams({ search: value.trim() }), 400);
  };

  const applyPrice = (event: React.FormEvent) => {
    event.preventDefault();
    const min = minInput.trim();
    const max = maxInput.trim();
    if (min && max && Number(min) > Number(max)) {
      toast.error("Minimum price cannot be higher than the maximum price");
      return;
    }
    updateParams({ minPrice: min, maxPrice: max });
  };

  const clearFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const hasFilters = Boolean(
    urlSearch || category || minPrice || maxPrice || inStock || onSale || sort !== "newest"
  );

  const pillClass = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
      active
        ? "border-green-700 bg-green-700 text-white"
        : "border-gray-300 bg-white text-gray-700 hover:border-green-500 hover:bg-green-50"
    }`;

  const products = data?.products ?? [];
  const pagination = data?.pagination;

  return (
    <>
      {/* Filters */}
      <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={searchText}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search products, categories or stores"
              aria-label="Search products"
              className={`${inputClass} pl-10 pr-10`}
            />
            {searchText && (
              <button
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) =>
              updateParams({ sort: e.target.value === "newest" ? "" : e.target.value })
            }
            aria-label="Sort products"
            className={inputClass}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Category buttons */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => updateParams({ category: "" })} className={pillClass(!category)}>
            All
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              onClick={() => updateParams({ category: item })}
              className={pillClass(category === item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Price range and switches */}
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4">
          <form onSubmit={applyPrice} className="flex flex-wrap items-end gap-2">
            <div>
              <label htmlFor="minPrice" className="mb-1 block text-xs font-medium text-gray-600">
                Min price (৳)
              </label>
              <input
                id="minPrice"
                type="number"
                min="0"
                inputMode="decimal"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                placeholder="0"
                className={priceInputClass}
              />
            </div>
            <div>
              <label htmlFor="maxPrice" className="mb-1 block text-xs font-medium text-gray-600">
                Max price (৳)
              </label>
              <input
                id="maxPrice"
                type="number"
                min="0"
                inputMode="decimal"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                placeholder="Any"
                className={priceInputClass}
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95"
            >
              Apply
            </button>
          </form>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => updateParams({ inStock: e.target.checked ? "true" : "" })}
              className="h-4 w-4 accent-green-700"
            />
            In stock only
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={onSale}
              onChange={(e) => updateParams({ onSale: e.target.checked ? "true" : "" })}
              className="h-4 w-4 accent-green-700"
            />
            On sale only
          </label>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-sm font-semibold text-red-600 hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Result count */}
      {pagination && !error && (
        <p className="mt-5 text-sm text-gray-600">
          Showing <span className="font-semibold text-gray-900">{products.length}</span> of{" "}
          <span className="font-semibold text-gray-900">{pagination.total}</span> product
          {pagination.total === 1 ? "" : "s"}
        </p>
      )}

      <div className="mt-5">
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
        {!error && loading && !data && <ProductGridSkeleton count={8} />}

        {/* Empty state */}
        {!error && !loading && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Package className="h-8 w-8" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-gray-900">No products found</h2>
            <p className="mt-1 text-sm text-gray-600">
              {hasFilters
                ? "Try a different search or clear the filters."
                : "No products are available right now. Please check back soon."}
            </p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Products */}
        {!error && products.length > 0 && (
          <div className={`${productGridClass} transition ${loading ? "opacity-50" : ""}`}>
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {pagination && !error && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onChange={(next) => {
              updateParams({ page: next === 1 ? "" : String(next) });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </div>
    </>
  );
}