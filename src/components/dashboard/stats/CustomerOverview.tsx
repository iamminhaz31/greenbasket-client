"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShoppingBag,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { formatDate, formatPrice } from "@/lib/format";
import type { CustomerStats } from "@/types/stats";
import { StatusBadge } from "@/components/orders/Badges";
import StatCard from "./StatCard";
import { OverviewError, OverviewSkeleton } from "./StatsStates";
import { BarChart, ChartCard, DonutChart, moneyTooltip, statusSegments } from "./charts";

export default function CustomerOverview() {
  const { data, error, loading, reload } = useDashboardStats<CustomerStats>("/api/stats/customer");

  if (loading) return <OverviewSkeleton cards={6} />;
  if (error || !data) return <OverviewError message={error} onRetry={reload} />;

  const { orders, totalSpent, monthly, statusBreakdown, recentOrders } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Orders" value={orders.total} icon={ClipboardList} tone="blue" />
        <StatCard label="Pending Orders" value={orders.pending} icon={Clock} tone="amber" />
        <StatCard
          label="In Progress"
          value={orders.inProgress}
          icon={Truck}
          tone="purple"
          hint="Confirmed or on the way"
        />
        <StatCard
          label="Completed Orders"
          value={orders.completed}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard label="Cancelled Orders" value={orders.cancelled} icon={XCircle} tone="red" />
        <StatCard
          label="Total Spent"
          value={formatPrice(totalSpent)}
          icon={Wallet}
          tone="green"
          hint="Cancelled orders not counted"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="My orders by status" subtitle="Every order you have placed">
          <DonutChart
            segments={statusSegments(statusBreakdown)}
            centerValue={orders.total}
            centerLabel="orders"
            emptyText="You have not placed any orders yet"
          />
        </ChartCard>

        <ChartCard title="Spending, last 6 months" subtitle="Cancelled orders are not counted">
          <BarChart
            data={monthly.map((month) => ({
              label: month.label,
              value: month.spent,
              tooltip: moneyTooltip(
                month.label,
                month.spent,
                `${month.orders} order${month.orders === 1 ? "" : "s"}`
              ),
            }))}
            colorClass="bg-orange-500"
            emptyText="No spending in the last 6 months"
          />
        </ChartCard>
      </div>

      {/* Recent orders */}
      <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-gray-900">Recent orders</h2>
          {recentOrders.length > 0 && (
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-green-200 px-6 py-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
              <ShoppingBag className="h-7 w-7" />
            </span>
            <p className="mt-3 font-semibold text-gray-900">No orders yet</p>
            <p className="mt-1 text-sm text-gray-600">Your recent orders will show up here.</p>
            <Link
              href="/shop"
              className="mt-4 inline-block rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-gray-100">
            {recentOrders.map((order) => (
              <li
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-gray-900">{order.orderNumber}</p>
                  <p className="truncate text-xs text-gray-600">
                    {order.storeName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-green-800">
                    {formatPrice(order.total)}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}