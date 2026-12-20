"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Product, Store } from "@/types";
import ProductForm from "./ProductForm";

export default function EditProduct({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch<{ product: Product }>(`/api/products/${id}`, { auth: false }),
      apiFetch<{ store: Store }>("/api/stores/me"),
    ])
      .then(([productData, storeData]) => {
        if (cancelled) return;
        if (productData.product.storeId !== storeData.store._id) {
          setError("This product does not belong to your store.");
          return;
        }
        setProduct(productData.product);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof ApiError ? err.message : "Could not load the product. Please try again."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
        <p className="mt-2 text-sm font-medium text-red-700">{error}</p>
        <Link
          href="/dashboard/my-store"
          className="mt-4 inline-block rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
        >
          Back to My Store
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-5 rounded-2xl border border-green-100 bg-white p-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  return <ProductForm product={product} />;
}