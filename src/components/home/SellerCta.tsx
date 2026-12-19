import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import Reveal from "./Reveal";

export default function SellerCta() {
  return (
    <section className="bg-green-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-green-900 px-6 py-14 text-center sm:px-12">
            <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-green-700/50" />
            <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-lime-400/15" />

            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-300 text-green-950">
                <Store className="h-7 w-7" />
              </span>
              <h2 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
                Own a grocery store? Sell on GreenBasket
              </h2>
              <p className="mt-3 text-green-100">
                Register as a Store Manager, add your products, manage your stock
                and receive orders from customers near you.
              </p>
              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-lime-300 px-7 py-3 text-sm font-bold text-green-950 transition hover:bg-lime-200 active:scale-95"
              >
                Register as Store Manager
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}