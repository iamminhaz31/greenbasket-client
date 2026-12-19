"use client";

import { useState } from "react";
import { Loader2, Server } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";

export default function ApiCheck() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [failed, setFailed] = useState(false);

  const runCheck = async () => {
    setLoading(true);
    setResult("");
    setFailed(false);
    try {
      const data = await apiFetch<unknown>("/api/me");
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setFailed(true);
      setResult(
        error instanceof ApiError
          ? `${error.message} (status ${error.status})`
          : "Unexpected error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 text-left">
      <button
        onClick={runCheck}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:opacity-70"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Server className="h-4 w-4" />}
        Check server connection
      </button>

      {result && (
        <pre
          className={`mt-3 max-h-56 overflow-auto rounded-xl p-3 text-xs ${
            failed ? "bg-red-50 text-red-700" : "bg-gray-900 text-green-300"
          }`}
        >
          {result}
        </pre>
      )}
    </div>
  );
}