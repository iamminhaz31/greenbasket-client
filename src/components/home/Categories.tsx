"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Apple,
  Carrot,
  Cookie,
  Croissant,
  CupSoda,
  Fish,
  Milk,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const icons: Record<string, LucideIcon> = {
  Fruits: Apple,
  Vegetables: Carrot,
  "Dairy & Eggs": Milk,
  "Meat & Fish": Fish,
  Bakery: Croissant,
  "Grains & Staples": Wheat,
  Beverages: CupSoda,
  Snacks: Cookie,
};

export default function Categories() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Browse"
            title="Shop by Category"
            subtitle="Find exactly what you need, from fresh produce to pantry staples."
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
          {CATEGORIES.map((category, i) => {
            const Icon = icons[category] ?? Apple;
            return (
              <Reveal key={category} delay={i * 0.05} className="h-full">
                <motion.div whileHover={{ y: -6 }} className="h-full">
                  <Link
                    href={`/shop?category=${encodeURIComponent(category)}`}
                    className="flex h-full flex-col items-center gap-4 rounded-2xl border border-green-100 bg-green-50/50 p-6 text-center transition hover:border-green-300 hover:bg-green-50 hover:shadow-md"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-700 text-white">
                      <Icon className="h-8 w-8" />
                    </span>
                    <span className="text-sm font-semibold text-gray-900 sm:text-base">
                      {category}
                    </span>
                  </Link>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}