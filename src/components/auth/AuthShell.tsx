import Link from "next/link";
import { Leaf, ShieldCheck, Store, Truck } from "lucide-react";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel (hidden on small screens) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-green-800 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-green-700/60" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-lime-400/20" />

        <Link href="/" className="relative flex items-center gap-2 text-2xl font-bold">
          <Leaf className="h-7 w-7 text-lime-300" />
          GreenBasket
        </Link>

        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold leading-tight">
            Fresh groceries,
            <br />
            delivered to your door.
          </h2>
          <p className="max-w-md text-green-100">
            Join GreenBasket to shop from trusted local stores, or open your own
            store and start selling today.
          </p>
          <ul className="space-y-3 text-sm text-green-50">
            <li className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-lime-300" />
              Fast home delivery
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-lime-300" />
              Secure payments
            </li>
            <li className="flex items-center gap-3">
              <Store className="h-5 w-5 text-lime-300" />
              Manage your own store as a Store Manager
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-green-200">
          &copy; {new Date().getFullYear()} GreenBasket. All rights reserved.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center bg-green-50/40 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-6 flex items-center gap-2 text-xl font-bold text-green-800 lg:hidden"
          >
            <Leaf className="h-6 w-6 text-green-600" />
            GreenBasket
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}