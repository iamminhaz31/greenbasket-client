"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, BadgePercent } from "lucide-react";
import { useApiData } from "@/hooks/useApiData";
import type { Product } from "@/types";
import OfferCard from "@/components/products/OfferCard";
import { ProductCardSkeleton } from "@/components/products/ProductSkeleton";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function SpecialOffers() {
  const { data, error, loading, reload } = useApiData<{ products: Product[] }>(
    "/api/products/offers?limit=4"
  );
  const products = data?.products ?? [];

  return (
    <section className="bg-orange-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Limited Time"
            title="Special Offers"
            subtitle="Grab these products while the discount lasts."
          />
        </Reveal>

        <div className="mt-12">
          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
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

          {!loading && !error && products.length === 0 && (
            <div className="rounded-2xl border border-dashed border-orange-200 bg-white px-6 py-14 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <BadgePercent className="h-7 w-7" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-gray-900">No offers right now</h3>
              <p className="mt-1 text-sm text-gray-600">
                Discounts will appear here as soon as stores add them.
              </p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product, i) => (
                <Reveal key={product._id} delay={i * 0.06} className="h-full">
                  <OfferCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>

        {products.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/shop?onSale=true"
              className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-700 active:scale-95"
            >
              View All Offers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}