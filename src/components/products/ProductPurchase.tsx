"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import { useAddToCart } from "@/hooks/useAddToCart";

export default function ProductPurchase({ product }: { product: Product }) {
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock < 1;

  return (
    <div className="rounded-2xl border border-green-100 bg-green-50/50 p-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center rounded-xl border border-gray-300 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            disabled={outOfStock || quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-11 w-11 items-center justify-center text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-base font-semibold text-gray-900">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
            disabled={outOfStock || quantity >= product.stock}
            aria-label="Increase quantity"
            className="flex h-11 w-11 items-center justify-center text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, quantity)}
          disabled={outOfStock}
          className="flex min-w-48 flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:active:scale-100"
        >
          <ShoppingCart className="h-5 w-5" />
          {outOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>

      {!outOfStock && (
        <p className="mt-3 text-sm text-gray-700">
          Total:{" "}
          <span className="font-bold text-green-800">
            {formatPrice(product.finalPrice * quantity)}
          </span>
        </p>
      )}
    </div>
  );
}