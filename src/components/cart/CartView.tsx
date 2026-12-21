"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowRight, Minus, Plus, ShoppingBasket, Store, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import ProductImage from "@/components/products/ProductImage";
import PageHeader from "@/components/dashboard/PageHeader";

export default function CartView() {
  const { items, ready, count, total, updateQuantity, removeItem } = useCart();

  // Wait until the saved cart is loaded, so "empty" is never shown by mistake
  if (!ready) {
    return (
      <>
        <PageHeader title="My Cart" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
        </div>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="My Cart" />
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <ShoppingBasket className="h-10 w-10" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-gray-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-gray-600">
            Add some fresh groceries and they will show up here.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="My Cart"
        subtitle={`${count} item${count === 1 ? "" : "s"} in your cart`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-4 rounded-2xl border border-green-100 bg-white p-4 shadow-sm"
            >
              <Link
                href={`/shop/${item.productId}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28"
              >
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="absolute inset-0 h-full w-full"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/shop/${item.productId}`}
                      className="line-clamp-2 font-bold text-gray-900 hover:text-green-700"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                      <Store className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{item.storeName}</span>
                    </p>
                    <p className="mt-1 text-sm text-gray-700">
                      {formatPrice(item.price)}{" "}
                      <span className="text-xs text-gray-500">/ {item.unit}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      removeItem(item.productId);
                      toast.success("Removed from your cart");
                    }}
                    aria-label={`Remove ${item.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <div>
                    <div className="flex items-center rounded-xl border border-gray-300">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center text-gray-700 transition hover:bg-green-50 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    {item.quantity >= item.stock && (
                      <p className="mt-1 text-xs text-amber-700">Maximum stock reached</p>
                    )}
                  </div>

                  <p className="text-lg font-extrabold text-green-800">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="text-lg font-bold text-gray-900">Cart Summary</h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-600">Total quantity</dt>
              <dd className="font-semibold text-gray-900">{count}</dd>
            </div>
            <div className="flex justify-between border-t border-gray-100 pt-3 text-base">
              <dt className="font-semibold text-gray-900">Total price</dt>
              <dd className="font-extrabold text-green-800">{formatPrice(total)}</dd>
            </div>
          </dl>

          <p className="mt-3 text-xs text-gray-500">
            Delivery charge is added at checkout. Prices are checked again when you place the
            order.
          </p>

          <Link
            href="/dashboard/checkout"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800 active:scale-95"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm font-semibold text-green-700 hover:underline"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </>
  );
}