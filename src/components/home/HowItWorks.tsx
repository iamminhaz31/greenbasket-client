"use client";

import { motion } from "framer-motion";
import { CreditCard, Search, ShoppingCart, Truck } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    icon: Search,
    title: "Browse & Choose",
    text: "Explore grocery stores and search for the products you love.",
  },
  {
    icon: ShoppingCart,
    title: "Add to Cart",
    text: "Add your items, adjust quantities and review your basket.",
  },
  {
    icon: CreditCard,
    title: "Checkout Securely",
    text: "Enter your delivery address and pay online or on delivery.",
  },
  {
    icon: Truck,
    title: "Get It Delivered",
    text: "Track your order status until it reaches your door.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-green-50 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Simple Process"
            title="How GreenBasket Works"
            subtitle="Four easy steps from your screen to your kitchen."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08} className="h-full">
              <motion.div
                whileHover={{ y: -6 }}
                className="relative h-full rounded-2xl bg-white p-7 shadow-sm transition hover:shadow-lg"
              >
                <span className="absolute right-5 top-4 text-5xl font-extrabold text-green-100">
                  {i + 1}
                </span>
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-700 text-white">
                  <step.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{step.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}