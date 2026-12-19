"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Apple,
  ArrowRight,
  Carrot,
  Cherry,
  ChevronLeft,
  ChevronRight,
  Croissant,
  Egg,
  Fish,
  Milk,
  Salad,
  ShoppingBasket,
  Truck,
  Wheat,
  type LucideIcon,
} from "lucide-react";

type Slide = {
  id: number;
  badge: string;
  title: string;
  description: string;
  gradient: string;
  icons: LucideIcon[];
};

const slides: Slide[] = [
  {
    id: 1,
    badge: "Farm Fresh",
    title: "Fresh Fruits & Vegetables, Picked for You",
    description:
      "Shop crisp vegetables and juicy fruits from trusted local stores, and get them at your door the same day.",
    gradient: "from-green-950 via-green-900 to-green-700",
    icons: [Apple, Carrot, Cherry, Salad],
  },
  {
    id: 2,
    badge: "Daily Essentials",
    title: "Everyday Groceries at Honest Prices",
    description:
      "From milk and eggs to fresh bread and staples, fill your basket with everything your kitchen needs.",
    gradient: "from-teal-950 via-teal-900 to-teal-700",
    icons: [Milk, Egg, Croissant, Wheat],
  },
  {
    id: 3,
    badge: "Fast Delivery",
    title: "Groceries Delivered Right to Your Door",
    description:
      "Order in minutes, track your delivery, and pay with Cash on Delivery or a secure online payment.",
    gradient: "from-orange-950 via-orange-900 to-orange-700",
    icons: [Truck, ShoppingBasket, Fish, Wheat],
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((next: number) => {
    setIndex((next + slides.length) % slides.length);
  }, []);

  // Auto-advance every 6 seconds, pause while the mouse is on the slider
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = slides[index];

  return (
    <section
      className="relative h-[540px] overflow-hidden md:h-[580px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured offers"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.id}
          className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          {/* Soft decorative circles */}
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />
          <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-lime-300/10" />

          <div className="relative mx-auto grid h-full max-w-7xl items-center gap-10 px-4 pb-16 sm:px-6 md:grid-cols-2 lg:px-8">
            <motion.div variants={container} initial="hidden" animate="visible">
              <motion.span
                variants={item}
                className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-lime-200"
              >
                {slide.badge}
              </motion.span>
              <motion.h1
                variants={item}
                className="mt-5 text-4xl font-extrabold leading-tight text-white sm:text-5xl"
              >
                {slide.title}
              </motion.h1>
              <motion.p
                variants={item}
                className="mt-5 max-w-lg text-base leading-relaxed text-green-50 sm:text-lg"
              >
                {slide.description}
              </motion.p>
              <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-lime-300 px-7 py-3 text-sm font-bold text-green-950 transition hover:bg-lime-200 active:scale-95"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center rounded-full border border-white/40 px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10 active:scale-95"
                >
                  How It Works
                </a>
              </motion.div>
            </motion.div>

            {/* Icon tiles (hidden on small screens) */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="visible"
              className="hidden w-full max-w-md grid-cols-2 gap-4 justify-self-end md:grid"
            >
              {slide.icons.map((Icon, i) => (
                <motion.div
                  key={i}
                  variants={item}
                  className={`flex aspect-[4/3] items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-sm ${
                    i % 2 === 1 ? "translate-y-6" : ""
                  }`}
                >
                  <Icon className="h-14 w-14 text-white lg:h-16 lg:w-16" strokeWidth={1.5} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Arrows */}
      <button
        onClick={() => goTo(index - 1)}
        aria-label="Previous slide"
        className="absolute left-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:flex"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={() => goTo(index + 1)}
        aria-label="Next slide"
        className="absolute right-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:flex"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2.5 rounded-full transition-all ${
              i === index ? "w-8 bg-lime-300" : "w-2.5 bg-white/50 hover:bg-white/80"
            }`}
          />
        ))}
      </div>
    </section>
  );
}