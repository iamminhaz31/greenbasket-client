"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import ProductImage from "./ProductImage";

export default function OfferCard({ product }: { product: Product }) {
  const saved = product.price - product.finalPrice;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-md transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-gray-100">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-sm font-extrabold text-white shadow">
          {product.discountPercent}% OFF
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-green-700">
          {product.category}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-12 text-lg font-bold text-gray-900">
          {product.name}
        </h3>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-extrabold text-orange-700">
            {formatPrice(product.finalPrice)}
          </span>
          <span className="text-sm text-gray-400 line-through">
            {formatPrice(product.price)}
          </span>
          <span className="text-xs text-gray-500">/ {product.unit}</span>
        </div>
        <p className="mt-1 text-sm font-medium text-green-700">
          You save {formatPrice(saved)} per {product.unit}
        </p>

        <div className="mt-auto pt-4">
          <Link
            href={`/shop/${product._id}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-700 active:scale-95"
          >
            Shop Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}