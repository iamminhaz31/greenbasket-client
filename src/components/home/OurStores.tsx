"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, MapPin, Package, Store as StoreIcon } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import type { Store } from "@/types";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

type StoreWithCount = Store & { productCount: number };

export default function OurStores() {
  const { data, error, loading, reload } = useApiData<{ stores: StoreWithCount[] }>("/api/stores");

  // Only stores that have products are shown, the busiest first
  const stores = (data?.stores ?? [])
    .filter((store) => store.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount)
    .slice(0, 6);

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Local Stores"
            title="Shop by Store"
            subtitle="Pick a grocery store you trust and browse everything it sells."
          />
        </Reveal>

        <div className="mt-12">
          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-52 animate-pulse rounded-2xl bg-gray-100" />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
              <p className="mt-2 text-sm font-medium text-red-700">{error}</p>
              <button
                onClick={reload}
                className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && stores.length === 0 && (
            <div className="rounded-2xl border border-dashed border-green-200 bg-green-50/50 px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                <StoreIcon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-gray-900">No stores yet</h3>
              <p className="mt-1 text-sm text-gray-600">
                Stores will show up here as soon as they add products.
              </p>
            </div>
          )}

          {!loading && !error && stores.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store, i) => (
                <Reveal key={store._id} delay={(i % 3) * 0.08} className="h-full">
                  <Link
                    href={`/shop?store=${store._id}`}
                    className="group flex h-full flex-col rounded-2xl border border-green-100 bg-green-50/40 p-6 transition hover:-translate-y-1 hover:border-green-300 hover:shadow-lg"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-700 text-white">
                      <StoreIcon className="h-7 w-7" />
                    </span>
                    <h3 className="mt-4 line-clamp-1 text-lg font-bold text-gray-900">
                      {store.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 min-h-10 text-sm text-gray-600">
                      {store.description || "Fresh groceries from a trusted local store."}
                    </p>

                    <ul className="mt-3 space-y-1.5 text-xs text-gray-700">
                      <li className="flex items-center gap-2">
                        <Package className="h-4 w-4 shrink-0 text-green-700" />
                        {store.productCount} product{store.productCount === 1 ? "" : "s"} available
                      </li>
                      {store.address && (
                        <li className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                          <span className="line-clamp-1">{store.address}</span>
                        </li>
                      )}
                    </ul>

                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-green-700">
                      Browse products
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}