"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types";

// Returns a function that adds a product to the cart of the logged-in customer
export function useAddToCart() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const { items, addItem } = useCart();

  return useCallback(
    (product: Product, quantity = 1) => {
      if (isPending) return false;

      // Visitors must log in first, then they come back to the same page
      if (!session) {
        const here = window.location.pathname + window.location.search;
        toast.error("Please log in to add items to your cart");
        router.push(`/login?callbackUrl=${encodeURIComponent(here)}`);
        return false;
      }

      if (session.user.role !== "customer") {
        toast.error("Only customer accounts can add items to the cart");
        return false;
      }

      if (product.stock < 1) {
        toast.error("This product is out of stock");
        return false;
      }

      const inCart = items.find((item) => item.productId === product._id)?.quantity ?? 0;
      if (inCart >= product.stock) {
        toast.error("Your cart already has all the available stock of this product");
        return false;
      }

      addItem(
        {
          productId: product._id,
          name: product.name,
          image: product.image,
          price: product.finalPrice,
          unit: product.unit,
          storeId: product.storeId,
          storeName: product.storeName,
          stock: product.stock,
        },
        quantity
      );
      toast.success(`${product.name} added to your cart`);
      return true;
    },
    [isPending, session, router, items, addItem]
  );
}