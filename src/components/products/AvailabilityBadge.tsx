import { LOW_STOCK_LIMIT } from "@/lib/categories";

export default function AvailabilityBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
        Out of Stock
      </span>
    );
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return (
      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
        Only {stock} left
      </span>
    );
  }
  return (
    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
      In Stock
    </span>
  );
}