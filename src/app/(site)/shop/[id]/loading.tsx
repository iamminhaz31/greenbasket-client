// Shown while the product details are loading
export default function ProductDetailsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-5 w-32 animate-pulse rounded bg-gray-100" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="aspect-square animate-pulse rounded-3xl bg-gray-100" />
        <div className="space-y-4">
          <div className="h-6 w-40 animate-pulse rounded bg-gray-100" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-gray-100" />
          <div className="h-5 w-1/2 animate-pulse rounded bg-gray-100" />
          <div className="h-32 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-gray-100" />
          <div className="h-16 animate-pulse rounded-2xl bg-gray-100" />
        </div>
      </div>
    </section>
  );
}