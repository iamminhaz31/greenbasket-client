import { Suspense } from "react";
import type { Metadata } from "next";
import ShopClient from "@/components/shop/ShopClient";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";

export const metadata: Metadata = {
  title: "Shop | GreenBasket",
  description: "Browse fresh groceries from local stores and add them to your cart.",
};

export default function ShopPage() {
  return (
    <>
      <section className="bg-green-900">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
          <span className="text-sm font-semibold uppercase tracking-widest text-lime-300">
            GreenBasket
          </span>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">Shop Fresh Groceries</h1>
          <p className="mx-auto mt-3 max-w-xl text-green-100">
            Search, filter and pick the best products from trusted local stores.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <ShopClient />
        </Suspense>
      </section>
    </>
  );
}