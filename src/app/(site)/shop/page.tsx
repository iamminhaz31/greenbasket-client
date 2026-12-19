import { ShoppingBasket } from "lucide-react";

export default function ShopPage() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-700">
        <ShoppingBasket className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-3xl font-bold text-gray-900">Shop</h1>
      <p className="mt-2 max-w-md text-gray-600">
        Our product catalogue is on its way. Please check back soon.
      </p>
    </section>
  );
}