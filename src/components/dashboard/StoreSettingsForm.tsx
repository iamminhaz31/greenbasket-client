"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import type { Store } from "@/types";
import { inputClass } from "@/components/auth/styles";

type FormErrors = Partial<Record<"name" | "description" | "address" | "phone", string>>;

export default function StoreSettingsForm() {
  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ store: Store }>("/api/stores/me")
      .then(({ store }) => {
        if (cancelled) return;
        setName(store.name);
        setDescription(store.description ?? "");
        setAddress(store.address ?? "");
        setPhone(store.phone ?? "");
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load your store details.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const validate = () => {
    const next: FormErrors = {};
    if (name.trim().length < 2 || name.trim().length > 60) {
      next.name = "Store name must be 2-60 characters";
    }
    if (description.length > 300) next.description = "Description can be at most 300 characters";
    if (address.length > 200) next.address = "Address can be at most 200 characters";
    if (phone.trim() && !/^[0-9+\-\s]{7,20}$/.test(phone.trim())) {
      next.phone = "Enter a valid phone number";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await apiFetch("/api/stores/me", {
        method: "PUT",
        body: {
          name: name.trim(),
          description: description.trim(),
          address: address.trim(),
          phone: phone.trim(),
        },
      });
      toast.success("Store updated successfully");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors) setErrors(error.errors as FormErrors);
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <div className="space-y-5 rounded-2xl border border-green-100 bg-white p-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-2xl space-y-5 rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-8"
    >
      <div>
        <label htmlFor="storeName" className="mb-1.5 block text-sm font-medium text-gray-700">
          Store name
        </label>
        <input
          id="storeName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="storeDescription" className="mb-1.5 block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="storeDescription"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell customers about your store"
          className={inputClass}
        />
        {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="storePhone" className="mb-1.5 block text-sm font-medium text-gray-700">
            Contact number
          </label>
          <input
            id="storePhone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +880 1700 000000"
            className={inputClass}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor="storeAddress" className="mb-1.5 block text-sm font-medium text-gray-700">
            Store address
          </label>
          <input
            id="storeAddress"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, area, city"
            className={inputClass}
          />
          {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          "Save Changes"
        )}
      </button>
    </form>
  );
}