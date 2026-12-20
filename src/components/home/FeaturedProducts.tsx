"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, Package } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import type { Product } from "@/types";
import ProductCard from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";
import { productGridClass } from "@/components/products/grid";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function FeaturedProducts() {
  const { data, error, loading, reload } = useApiData<{ products: Product[] }>(
    "/api/products/featured?limit=8"
  );
  const products = data?.products ?? [];

  return (
    <section className="bg-green-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Fresh Picks"
            title="Featured Products"
            subtitle="Our newest arrivals from trusted local stores."
          />
        </Reveal>

        <div className="mt-12">
          {loading && <ProductGridSkeleton count={4} />}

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

          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                <Package className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-gray-900">No products yet</h3>
              <p className="mt-1 text-sm text-gray-600">
                New groceries are on their way. Please check back soon.
              </p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className={productGridClass}>
              {products.map((product, i) => (
                <Reveal key={product._id} delay={(i % 4) * 0.06} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-green-700 px-7 py-3 text-sm font-bold text-white transition hover:bg-green-800 active:scale-95"
          >
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}