import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Store as StoreIcon } from "lucide-react";
import { requireUser } from "@/lib/session";
import { formatPrice } from "@/lib/format";
import type { Product, Store } from "@/types";
import ProductImage from "@/components/products/ProductImage";
import AvailabilityBadge from "@/components/products/AvailabilityBadge";
import ProductPurchase from "@/components/products/ProductPurchase";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

type LoadResult =
  | { kind: "ok"; product: Product; store: Store }
  | { kind: "notfound" }
  | { kind: "error" };

async function loadProduct(id: string): Promise<LoadResult> {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/products/${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );
    if (response.status === 404) return { kind: "notfound" };
    if (!response.ok) return { kind: "error" };

    const data = await response.json();
    return { kind: "ok", product: data.product, store: data.store };
  } catch {
    return { kind: "error" };
  }
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params;

  // Visitors who are not logged in go to Login first, then come back here
  await requireUser(`/shop/${id}`);

  const result = await loadProduct(id);

  if (result.kind === "notfound") notFound();

  if (result.kind === "error") {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Could not load this product</h1>
        <p className="mt-2 text-gray-600">
          The server did not respond. Please try again in a moment.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          Back to Shop
        </Link>
      </section>
    );
  }

  const { product, store } = result;
  const onSale = product.discountPrice !== null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image */}
        <div className="relative overflow-hidden rounded-3xl border border-green-100 bg-gray-100">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="aspect-square w-full"
          />
          {onSale && (
            <span className="absolute left-4 top-4 rounded-full bg-orange-600 px-4 py-1.5 text-sm font-extrabold text-white shadow">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
              {product.category}
            </span>
            <AvailabilityBadge stock={product.stock} />
          </div>

          <h1 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">{product.name}</h1>

          <p className="mt-2 flex items-center gap-2 text-sm text-gray-600">
            <StoreIcon className="h-4 w-4" />
            Sold by <span className="font-semibold text-gray-900">{store.name}</span>
          </p>

          {/* Price */}
          <div className="mt-5 rounded-2xl border border-green-100 bg-white p-5">
            {onSale ? (
              <>
                <p className="text-sm text-gray-600">
                  Regular price:{" "}
                  <span className="font-semibold text-gray-500 line-through">
                    {formatPrice(product.price)}
                  </span>
                </p>
                <p className="mt-1 flex flex-wrap items-baseline gap-2">
                  <span className="text-sm text-gray-600">Discounted price:</span>
                  <span className="text-3xl font-extrabold text-orange-700">
                    {formatPrice(product.finalPrice)}
                  </span>
                  <span className="text-sm text-gray-500">/ {product.unit}</span>
                </p>
                <p className="mt-2 text-sm font-medium text-green-700">
                  You save {formatPrice(product.price - product.finalPrice)} per {product.unit} (
                  {product.discountPercent}% off)
                </p>
              </>
            ) : (
              <p className="flex flex-wrap items-baseline gap-2">
                <span className="text-sm text-gray-600">Regular price:</span>
                <span className="text-3xl font-extrabold text-green-800">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm text-gray-500">/ {product.unit}</span>
              </p>
            )}
          </div>

          {/* Stock */}
          <p className="mt-4 text-sm text-gray-700">
            {product.stock > 0 ? (
              <>
                <span className="font-semibold text-gray-900">{product.stock}</span> {product.unit}{" "}
                available in stock
              </>
            ) : (
              <span className="font-semibold text-red-600">This product is currently out of stock.</span>
            )}
          </p>

          <div className="mt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-gray-700">
              {product.description}
            </p>
          </div>

          <div className="mt-6">
            <ProductPurchase product={product} />
          </div>

          {/* Store information */}
          <div className="mt-6 rounded-2xl border border-green-100 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
              <StoreIcon className="h-5 w-5 text-green-700" />
              Store information
            </h2>
            <p className="mt-2 font-semibold text-gray-900">{store.name}</p>
            {store.description && (
              <p className="mt-1 text-sm text-gray-600">{store.description}</p>
            )}
            <ul className="mt-3 space-y-2 text-sm text-gray-700">
              {store.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  {store.address}
                </li>
              )}
              {store.phone && (
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  {store.phone}
                </li>
              )}
              {!store.address && !store.phone && (
                <li className="text-gray-500">The store has not added contact details yet.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}