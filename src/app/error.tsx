"use client";

import { startTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Home, LayoutDashboard, RotateCcw } from "lucide-react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

// Shown when something unexpected breaks while a page is being displayed
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  // An error that came from the server needs a fresh request.
  // Calling only reset() would show the same error again.
  const tryAgain = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-green-50 px-5 py-16 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-10 w-10" />
      </span>

      <h1 className="mt-6 text-2xl font-bold text-gray-900 sm:text-3xl">Something went wrong</h1>
      <p className="mt-3 max-w-md text-gray-600">
        We could not show this page because of an unexpected problem. Please try again. If it keeps
        happening, go back to the home page and log in again.
      </p>
      {error.digest && (
        <p className="mt-2 text-xs text-gray-500">Reference: {error.digest}</p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={tryAgain}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-700 px-6 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
        >
          <Home className="h-4 w-4" />
          Go to Home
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