// Shown at once when a dashboard page is opening
export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-6 h-9 w-72 animate-pulse rounded-lg bg-white" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
      <div className="mt-6 h-72 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}