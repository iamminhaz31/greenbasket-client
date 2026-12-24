import Link from "next/link";
import { Home, LayoutDashboard, Leaf, ShoppingBasket } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-green-50 px-5 py-16 text-center">
      <Link href="/" className="flex items-center gap-2 text-xl font-bold text-green-800">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
          <Leaf className="h-5 w-5" />
        </span>
        GreenBasket
      </Link>

      <p className="mt-10 text-8xl font-extrabold text-green-700 sm:text-9xl">404</p>
      <h1 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
        This page could not be found
      </h1>
      <p className="mt-3 max-w-md text-gray-600">
        The page you are looking for may have moved or does not exist. Let us take you back to the
        shop.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95"
        >
          <Home className="h-4 w-4" />
          Go to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-700 px-6 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
        >
          <ShoppingBasket className="h-4 w-4" />
          Browse Products
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-white"
        >
          <LayoutDashboard className="h-4 w-4" />
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}