"use client";

import {
  CircleDollarSign,
  ClipboardList,
  Clock,
  Package,
  PackageCheck,
  Store,
  UserCog,
  Users,
} from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatPrice } from "@/lib/format";
import type { AdminStats } from "@/types/stats";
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

export default function AdminOverview() {
  const { data, error, loading, reload } = useDashboardStats<AdminStats>("/api/stats/admin");

  if (loading) return <OverviewSkeleton cards={8} />;
  if (error || !data) return <OverviewError message={error} onRetry={reload} />;

  const { totals, daily, statusBreakdown, topStores } = data;
  const periodRevenue = daily.reduce((sum, day) => sum + day.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Customers" value={totals.customers} icon={Users} tone="blue" />
        <StatCard label="Store Managers" value={totals.managers} icon={UserCog} tone="purple" />
        <StatCard label="Total Stores" value={totals.stores} icon={Store} tone="green" />
        <StatCard label="Total Products" value={totals.products} icon={Package} tone="orange" />
        <StatCard label="Total Orders" value={totals.orders} icon={ClipboardList} tone="blue" />
        <StatCard label="Pending Orders" value={totals.pendingOrders} icon={Clock} tone="amber" />
        <StatCard
          label="Delivered Orders"
          value={totals.deliveredOrders}
          icon={PackageCheck}
          tone="green"
        />
        <StatCard
          label="Total Revenue"
          value={formatPrice(totals.revenue)}
          icon={CircleDollarSign}
          tone="green"
          hint="From successful payments"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Revenue, last 14 days"
          subtitle={`${formatPrice(periodRevenue)} collected in this period`}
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

        <ChartCard title="Orders by status" subtitle="All orders on GreenBasket">
          <DonutChart
            segments={statusSegments(statusBreakdown)}
            centerValue={totals.orders}
            centerLabel="orders"
            emptyText="No orders have been placed yet"
          />
        </ChartCard>
      </div>

      <ChartCard title="Top stores by sales" subtitle="Based on paid orders">
        <RankedBars
          items={topStores.map((store) => ({
            label: store.storeName,
            value: store.sales,
            display: formatPrice(store.sales),
            sub: `${store.orders} paid order${store.orders === 1 ? "" : "s"}`,
          }))}
          emptyText="No sales yet"
        />
      </ChartCard>
    </div>
  );
}