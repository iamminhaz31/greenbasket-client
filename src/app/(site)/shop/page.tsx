import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Store as StoreIcon, X } from "lucide-react";
import ShopClient from "@/components/shop/ShopClient";
import { ProductGridSkeleton } from "@/components/products/ProductSkeleton";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse fresh groceries from local stores and add them to your cart.",
};

type ShopPageProps = {
  searchParams: Promise<{ store?: string }>;
};

// Finds the name of the store the customer is browsing (null if it is not found)
async function loadStoreName(storeId?: string) {
  if (!storeId || !/^[a-f\d]{24}$/i.test(storeId)) return null;

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/stores`, {
      cache: "no-store",
    });
    if (!response.ok) return null;

    const data = (await response.json()) as { stores: { _id: string; name: string }[] };
    return data.stores.find((store) => store._id === storeId)?.name ?? null;
  } catch {
    return null;
  }
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { store } = await searchParams;
  const storeName = await loadStoreName(store);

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
        {storeName && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-3">
            <p className="flex items-center gap-2 text-sm text-green-900">
              <StoreIcon className="h-5 w-5" />
              Showing products from <span className="font-bold">{storeName}</span>
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1 rounded-lg border border-green-700 px-3 py-1.5 text-xs font-semibold text-green-700 transition hover:bg-green-100"
            >
              <X className="h-3.5 w-3.5" />
              Show all stores
            </Link>
          </div>
        )}

        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <ShopClient />
        </Suspense>
      </section>
    </>
  );
}