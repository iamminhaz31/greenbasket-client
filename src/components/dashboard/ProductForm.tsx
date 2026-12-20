"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { CATEGORIES, UNITS } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import type { Product, Store } from "@/types";
import { inputClass } from "@/components/auth/styles";
import ImageUpload from "./ImageUpload";

type FieldName =
  | "name"
  | "category"
  | "unit"
  | "price"
  | "discountPrice"
  | "stock"
  | "description"
  | "image";

type FormErrors = Partial<Record<FieldName, string>>;

function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const [storeName, setStoreName] = useState(product?.storeName ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [unit, setUnit] = useState(product?.unit ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [discountPrice, setDiscountPrice] = useState(
    product?.discountPrice ? String(product.discountPrice) : ""
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState(product?.image ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  // The store name is shown (read only) when adding a product
  useEffect(() => {
    if (isEdit) return;
    let cancelled = false;
    apiFetch<{ store: Store }>("/api/stores/me")
      .then((data) => {
        if (!cancelled) setStoreName(data.store.name);
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load your store details.");
      });
    return () => {
      cancelled = true;
    };
  }, [isEdit]);

  const priceNumber = Number(price);
  const discountNumber = Number(discountPrice);
  const showPreview =
    price !== "" &&
    discountPrice !== "" &&
    priceNumber > 0 &&
    discountNumber > 0 &&
    discountNumber < priceNumber;

  const validate = () => {
    const next: FormErrors = {};

    if (name.trim().length < 2 || name.trim().length > 100) {
      next.name = "Product name must be 2-100 characters";
    }
    if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      next.category = "Select a category";
    }
    if (!UNITS.includes(unit as (typeof UNITS)[number])) {
      next.unit = "Select a unit";
    }
    if (price === "" || !Number.isFinite(priceNumber) || priceNumber <= 0) {
      next.price = "Enter a price greater than 0";
    }
    if (discountPrice !== "") {
      if (!Number.isFinite(discountNumber) || discountNumber <= 0) {
        next.discountPrice = "Discounted price must be greater than 0";
      } else if (!next.price && discountNumber >= priceNumber) {
        next.discountPrice = "Discounted price must be lower than the regular price";
      }
    }
    if (stock === "" || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      next.stock = "Stock must be a whole number (0 or more)";
    }
    if (description.trim().length < 5 || description.trim().length > 1000) {
      next.description = "Description must be 5-1000 characters";
    }
    if (!image) {
      next.image = "Product image is required";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const resetForm = () => {
    setName("");
    setCategory("");
    setUnit("");
    setPrice("");
    setDiscountPrice("");
    setStock("");
    setDescription("");
    setImage("");
    setErrors({});
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        category,
        unit,
        price: Number(price),
        discountPrice: discountPrice === "" ? null : Number(discountPrice),
        stock: Number(stock),
        image,
      };

      if (isEdit && product) {
        await apiFetch(`/api/manager/products/${product._id}`, {
          method: "PUT",
          body: payload,
        });
        toast.success("Product updated successfully");
        router.push("/dashboard/my-store");
        router.refresh();
      } else {
        await apiFetch("/api/manager/products", { method: "POST", body: payload });
        toast.success("Product added successfully");
        resetForm();
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors) setErrors(error.errors as FormErrors);
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Store name" htmlFor="storeName" hint="Change it in Store Settings">
          <input
            id="storeName"
            value={storeName}
            readOnly
            placeholder="Loading..."
            className={`${inputClass} cursor-not-allowed bg-gray-100 text-gray-600`}
          />
        </Field>

        <Field label="Product name" htmlFor="name" error={errors.name}>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Fresh Red Apples"
            className={inputClass}
          />
        </Field>

        <Field label="Category" htmlFor="category" error={errors.category}>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Unit" htmlFor="unit" error={errors.unit}>
          <select
            id="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a unit</option>
            {UNITS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Regular price (৳)" htmlFor="price" error={errors.price}>
          <input
            id="price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g. 250"
            className={inputClass}
          />
        </Field>

        <Field
          label="Discounted price (৳), optional"
          htmlFor="discountPrice"
          error={errors.discountPrice}
          hint={
            showPreview
              ? `Customers will pay ${formatPrice(discountNumber)} (${Math.round(
                  (1 - discountNumber / priceNumber) * 100
                )}% off)`
              : "Leave empty if there is no discount"
          }
        >
          <input
            id="discountPrice"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="e.g. 220"
            className={inputClass}
          />
        </Field>

        <Field label="Available stock" htmlFor="stock" error={errors.stock}>
          <input
            id="stock"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="e.g. 50"
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Description" htmlFor="description" error={errors.description}>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the product: freshness, origin, how it is packed..."
          className={inputClass}
        />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-gray-700">Product image</span>
        <ImageUpload value={image} onChange={setImage} error={errors.image} />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Add Product"
          )}
        </button>
        {isEdit && (
          <Link
            href="/dashboard/my-store"
            className="inline-flex items-center rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}