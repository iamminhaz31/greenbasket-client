"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import type { AssistantProduct } from "@/types/assistant";
import { formatPrice } from "@/lib/format";
import ProductImage from "@/components/products/ProductImage";

type AssistantProductCardProps = {
  product: AssistantProduct;
  onAdd: (product: AssistantProduct) => void;
  onNavigate: () => void;
};

export default function AssistantProductCard({
  product,
  onAdd,
  onNavigate,
}: AssistantProductCardProps) {
  const unavailable = product.stock < 1;
  const onSale = product.discountPrice !== null;

  return (
    <div className="flex gap-3 rounded-2xl border border-green-100 bg-white p-3 shadow-sm">
      <Link
        href={`/shop/${product._id}`}
        onClick={onNavigate}
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="absolute inset-0 h-full w-full"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <Link
          href={`/shop/${product._id}`}
          onClick={onNavigate}
          className="line-clamp-1 text-sm font-bold text-gray-900 hover:text-green-700"
        >
          {product.name}
        </Link>
        <p className="truncate text-xs text-gray-600">{product.storeName}</p>

        <p className="mt-0.5 text-sm">
          <span className="font-extrabold text-green-800">{formatPrice(product.finalPrice)}</span>
          <span className="text-xs text-gray-500"> / {product.unit}</span>
          {onSale && (
            <span className="ml-1.5 text-xs text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2">
          {unavailable ? (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
              Out of stock
            </span>
          ) : (
            <span className="text-xs font-medium text-gray-700">
              Suggested: {product.suggestedQuantity} {product.unit}
            </span>
          )}

          <button
            onClick={() => onAdd(product)}
            disabled={unavailable}
            className="inline-flex items-center gap-1 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}