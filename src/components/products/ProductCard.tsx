"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, ShoppingCart, Store } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import { useAddToCart } from "@/hooks/useAddToCart";
import ProductImage from "./ProductImage";
import AvailabilityBadge from "./AvailabilityBadge";

export default function ProductCard({ product }: { product: Product }) {
  const addToCart = useAddToCart();
  const outOfStock = product.stock < 1;
  const onSale = product.discountPrice !== null;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-xl"
    >
      <Link
        href={`/shop/${product._id}`}
        className="relative block aspect-square overflow-hidden bg-gray-100"
      >
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        {onSale && (
          <span className="absolute left-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-xs font-bold text-white shadow">
            {product.discountPercent}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-bold uppercase tracking-wide text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800">
            {product.category}
          </span>
          <AvailabilityBadge stock={product.stock} />
        </div>

        <h3 className="mt-3 line-clamp-2 min-h-12 text-base font-bold text-gray-900">
          {product.name}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.storeName}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-extrabold text-green-800">
            {formatPrice(product.finalPrice)}
          </span>
          <span className="text-xs text-gray-500">/ {product.unit}</span>
          {onSale && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link
            href={`/shop/${product._id}`}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-green-700 px-2 py-2.5 text-xs font-semibold text-green-700 transition hover:bg-green-50 active:scale-95"
          >
            <Eye className="h-4 w-4" />
            View Details
          </Link>
          <button
            onClick={() => addToCart(product)}
            disabled={outOfStock}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-green-700 px-2 py-2.5 text-xs font-semibold text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:active:scale-100"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? "Unavailable" : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}