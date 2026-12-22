"use client";

import {
  AlertTriangle,
  CircleDollarSign,
  ClipboardList,
  Clock,
  Package,
  PackageCheck,
  PackageX,
  Truck,
} from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatPrice } from "@/lib/format";
import type { ManagerStats } from "@/types/stats";
import StatCard from "./StatCard";
import { OverviewError, OverviewSkeleton } from "./StatsStates";
import {
  BarChart,
  ChartCard,
  DonutChart,
  RankedBars,
  moneyTooltip,
  statusSegments,
} from "./charts";

export default function ManagerOverview() {
  const { data, error, loading, reload } = useDashboardStats<ManagerStats>("/api/stats/manager");

  if (loading) return <OverviewSkeleton cards={8} />;
  if (error || !data) return <OverviewError message={error} onRetry={reload} />;

  const { products, orders, sales, daily, statusBreakdown, topProducts, store } = data;
  const periodSales = daily.reduce((sum, day) => sum + day.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Products" value={products.total} icon={Package} tone="blue" />
        <StatCard
          label="Available Products"
          value={products.available}
          icon={PackageCheck}
          tone="green"
          hint="Stock of 1 or more"
        />
        <StatCard
          label="Low Stock Products"
          value={products.low}
          icon={AlertTriangle}
          tone="amber"
          hint="10 or fewer left"
        />
        <StatCard
          label="Out of Stock Products"
          value={products.out}
          icon={PackageX}
          tone="red"
        />
        <StatCard label="Total Orders" value={orders.total} icon={ClipboardList} tone="blue" />
        <StatCard
          label="Pending Orders"
          value={orders.pending}
          icon={Clock}
          tone="amber"
          hint={`${orders.inProgress} in progress`}
        />
        <StatCard
          label="Completed Orders"
          value={orders.completed}
          icon={Truck}
          tone="green"
          hint={`${orders.cancelled} cancelled`}
        />
        <StatCard
          label="Total Sales"
          value={formatPrice(sales)}
          icon={CircleDollarSign}
          tone="green"
          hint="From paid orders"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Sales, last 14 days"
          subtitle={`${store.name}: ${formatPrice(periodSales)} in this period`}
        >
          <BarChart
            data={daily.map((day) => ({
              label: day.label,
              value: day.revenue,
              tooltip: moneyTooltip(
                day.label,
                day.revenue,
                `${day.orders} order${day.orders === 1 ? "" : "s"}`
              ),
            }))}
            emptyText="No paid orders in the last 14 days"
          />
        </ChartCard>

        <ChartCard title="Orders by status" subtitle="All orders of your store">
          <DonutChart
            segments={statusSegments(statusBreakdown)}
            centerValue={orders.total}
            centerLabel="orders"
            emptyText="Your store has no orders yet"
          />
        </ChartCard>

        <ChartCard title="Stock overview" subtitle="How your products are doing">
          <DonutChart
            segments={[
              {
                label: "In stock",
                value: Math.max(products.available - products.low, 0),
                color: "#16a34a",
              },
              { label: "Low stock", value: products.low, color: "#f59e0b" },
              { label: "Out of stock", value: products.out, color: "#ef4444" },
            ]}
            centerValue={products.total}
            centerLabel="products"
            emptyText="You have not added any products yet"
          />
        </ChartCard>

        <ChartCard title="Top selling products" subtitle="By quantity sold (cancelled orders excluded)">
          <RankedBars
            items={topProducts.map((product) => ({
              label: product.name,
              value: product.quantity,
              display: `${product.quantity} sold`,
              sub: formatPrice(product.sales),
            }))}
            colorClass="bg-orange-500"
            emptyText="No products have been sold yet"
          />
        </ChartCard>
      </div>
    </div>
  );
}