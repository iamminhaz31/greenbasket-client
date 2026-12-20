"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";

type State<T> = { key: string; data: T | null; error: string } | null;

// Loads public data from the server and gives loading, error and reload
export function useApiData<T>(path: string) {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<State<T>>(null);
  const key = `${path}#${reloadKey}`;

  useEffect(() => {
    let cancelled = false;
    const requestKey = `${path}#${reloadKey}`;

    apiFetch<T>(path, { auth: false })
      .then((data) => {
        if (!cancelled) setState({ key: requestKey, data, error: "" });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({
          key: requestKey,
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : "Could not load data. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [path, reloadKey]);

  const loading = state?.key !== key;
  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  return {
    data: loading ? null : (state?.data ?? null),
    error: loading ? "" : (state?.error ?? ""),
    loading,
    reload,
  };
}