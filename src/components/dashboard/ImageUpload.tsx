"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";

// The picture the manager picks can be big, it is made smaller before it is uploaded
const MAX_PICKED_SIZE = 15 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIDE = 1000; // the longest side in pixels
const QUALITY = 0.82;

type ImageUploadProps = {
  value: string;
  onChange: (url: string) => void;
  error?: string;
};

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

// Makes the picture smaller (size and weight) inside the browser
async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Canvas is not available");
  }

  // A white background, so transparent pictures do not turn black
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // WebP is the smallest. Some old browsers cannot make it, so JPEG is the backup.
  let blob = await canvasToBlob(canvas, "image/webp");
  if (!blob || blob.type !== "image/webp") blob = await canvasToBlob(canvas, "image/jpeg");
  if (!blob) throw new Error("Could not make the image smaller");

  const extension = blob.type === "image/webp" ? "webp" : "jpg";
  const name = file.name.replace(/\.[^.]+$/, "") || "product";
  return new File([blob], `${name}.${extension}`, { type: blob.type });
}

export default function ImageUpload({ value, onChange, error }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a JPG, PNG, WEBP or GIF image");
      return;
    }
    if (file.size > MAX_PICKED_SIZE) {
      toast.error("Image must be smaller than 15 MB");
      return;
    }

    setUploading(true);
    try {
      let toUpload = file;
      try {
        toUpload = await shrinkImage(file);
      } catch {
        // If shrinking is not possible, a small original can still be uploaded
        if (file.size > 4 * 1024 * 1024) {
          toast.error("Could not prepare this image. Please choose a smaller one.");
          return;
        }
      }

      const formData = new FormData();
      formData.append("image", toUpload);

      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.url) {
        toast.error(data?.message || "Image upload failed. Please try again.");
        return;
      }

      onChange(data.url);
      toast.success(
        toUpload === file
          ? "Image uploaded"
          : `Image uploaded (${formatSize(file.size)} reduced to ${formatSize(toUpload.size)})`
      );
    } catch {
      toast.error("Image upload failed. Please check your connection.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div className="relative w-full overflow-hidden rounded-xl border border-gray-300 bg-gray-50 sm:w-64">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Product preview"
            referrerPolicy="no-referrer"
            className="aspect-square w-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow transition hover:bg-red-600 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-full bg-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-70"
          >
            {uploading ? "Uploading..." : "Change image"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition sm:w-64 ${
            error
              ? "border-red-400 bg-red-50"
              : "border-gray-300 bg-gray-50 hover:border-green-500 hover:bg-green-50"
          }`}
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-green-700" />
          ) : (
            <ImagePlus className="h-8 w-8 text-green-700" />
          )}
          <span className="text-sm font-semibold text-gray-700">
            {uploading ? "Uploading..." : "Click to upload an image"}
          </span>
          <span className="text-xs text-gray-500">
            JPG, PNG, WEBP or GIF. Large pictures are made smaller automatically.
          </span>
        </button>
      )}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}