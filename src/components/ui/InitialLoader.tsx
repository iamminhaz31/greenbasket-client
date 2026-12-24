"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

// The screen stays at least this long, so it never flashes
const MIN_VISIBLE_MS = 700;
const FADE_MS = 400;

export default function InitialLoader() {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    const started = performance.now();
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let removeTimer: ReturnType<typeof setTimeout> | undefined;

    const hide = () => {
      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - started));
      hideTimer = setTimeout(() => {
        setPhase("fading");
        removeTimer = setTimeout(() => setPhase("gone"), FADE_MS);
      }, wait);
    };

    // Hide when the page has finished loading
    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide, { once: true });

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
      window.removeEventListener("load", hide);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      id="gb-splash"
      role="status"
      aria-label="Loading GreenBasket"
      className={`fixed inset-0 z-100 flex flex-col items-center justify-center bg-green-900 transition-opacity duration-400 ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex h-20 w-20 animate-pulse items-center justify-center rounded-3xl bg-green-600 text-white shadow-2xl">
        <Leaf className="h-10 w-10" />
      </div>
      <p className="mt-5 text-3xl font-extrabold tracking-tight text-white">GreenBasket</p>
      <p className="mt-1 text-sm text-green-200">Fresh groceries, delivered to your door</p>
      <div className="mt-8 h-1.5 w-44 overflow-hidden rounded-full bg-green-800">
        <div className="gb-progress h-full w-1/3 rounded-full bg-lime-300" />
      </div>
    </div>
  );
}