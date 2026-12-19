"use client";

import { motion } from "framer-motion";
import { BadgePercent, ShieldCheck, Sprout, Truck } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const benefits = [
  {
    icon: Sprout,
    title: "Fresh and Quality Products",
    text: "Every item comes from verified local stores that care about freshness.",
  },
  {
    icon: BadgePercent,
    title: "Affordable Prices",
    text: "Compare prices, grab daily discounts and save on every order.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    text: "Your groceries are packed quickly and delivered straight to your home.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    text: "Pay on delivery or use our protected online payment gateway.",
  },
];

export default function WhyChoose() {
  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Our Promise"
            title="Why Choose GreenBasket?"
            subtitle="We make grocery shopping simple, affordable and reliable."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, i) => (
            <Reveal key={benefit.title} delay={i * 0.08} className="h-full">
              <motion.div
                whileHover={{ y: -6 }}
                className="h-full rounded-2xl border border-green-100 p-7 transition hover:border-green-300 hover:shadow-lg"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
                  <benefit.icon className="h-7 w-7" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-gray-900">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{benefit.text}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}