import type { ReactNode } from "react";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { formatPrice } from "@/lib/format";
import type { StatusCount } from "@/types/stats";

export const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  ready_for_delivery: "#6366f1",
  out_for_delivery: "#a855f7",
  delivered: "#16a34a",
  cancelled: "#ef4444",
};

export type Segment = { label: string; value: number; color: string };

// Turns the status counts from the server into donut segments
export function statusSegments(breakdown: StatusCount[]): Segment[] {
  return breakdown.map((item) => ({
    label: ORDER_STATUS_LABELS[item.status],
    value: item.count,
    color: STATUS_COLORS[item.status] ?? "#9ca3af",
  }));
}

export function ChartCard({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-green-100 bg-white p-5 shadow-sm ${className}`}>
      <h2 className="text-base font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-gray-600">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 text-center text-sm text-gray-500">
      {text}
    </div>
  );
}

// ---------------- Bar chart ----------------

export type BarDatum = { label: string; value: number; tooltip: string };

export function BarChart({
  data,
  colorClass = "bg-green-600",
  emptyText = "No data yet",
}: {
  data: BarDatum[];
  colorClass?: string;
  emptyText?: string;
}) {
  const max = Math.max(0, ...data.map((item) => item.value));
  if (max === 0) return <EmptyChart text={emptyText} />;

  // Many bars: show the label under every second bar so they do not overlap
  const labelStep = data.length > 8 ? 2 : 1;

  return (
    <div>
      <div className="relative h-56">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
          <div className="border-t border-dashed border-gray-200" />
          <div className="border-t border-dashed border-gray-200" />
          <div className="border-t border-gray-300" />
        </div>

        <div className="relative flex h-full items-end gap-1.5 sm:gap-2">
          {data.map((item) => (
            <div
              key={item.label}
              className="group flex h-full flex-1 items-end"
              tabIndex={0}
              aria-label={item.tooltip}
            >
              <div
                className={`relative w-full rounded-t-md transition group-hover:opacity-80 ${colorClass}`}
                style={{
                  height: `${item.value > 0 ? Math.max((item.value / max) * 100, 3) : 0}%`,
                }}
              >
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus:opacity-100"
                >
                  {item.tooltip}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex gap-1.5 sm:gap-2">
        {data.map((item, index) => (
          <div key={item.label} className="relative h-4 min-w-0 flex-1">
            {index % labelStep === 0 && (
              <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] text-gray-500">
                {item.label}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- Donut chart ----------------

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
  emptyText = "No data yet",
}: {
  segments: Segment[];
  centerValue: string | number;
  centerLabel: string;
  emptyText?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  if (total === 0) return <EmptyChart text={emptyText} />;

  // Every arc starts where the previous one ended
  const arcs = segments
    .filter((segment) => segment.value > 0)
    .reduce<(Segment & { percent: number; start: number })[]>((list, segment) => {
      const last = list[list.length - 1];
      list.push({
        ...segment,
        percent: (segment.value / total) * 100,
        start: last ? last.start + last.percent : 0,
      });
      return list;
    }, []);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg
          viewBox="0 0 42 42"
          className="h-full w-full"
          role="img"
          aria-label={`${centerLabel}: ${centerValue}`}
        >
          <circle cx="21" cy="21" r="15.915" fill="none" stroke="#f3f4f6" strokeWidth="6" />
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="21"
              cy="21"
              r="15.915"
              fill="none"
              stroke={arc.color}
              strokeWidth="6"
              strokeDasharray={`${arc.percent} ${100 - arc.percent}`}
              strokeDashoffset={25 - arc.start}
            >
              <title>{`${arc.label}: ${arc.value}`}</title>
            </circle>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-gray-900">{centerValue}</span>
          <span className="text-xs text-gray-500">{centerLabel}</span>
        </div>
      </div>

      <ul className="w-full space-y-2 text-sm">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: segment.color }}
            />
            <span className={segment.value > 0 ? "text-gray-800" : "text-gray-400"}>
              {segment.label}
            </span>
            <span className="ml-auto font-semibold text-gray-900">{segment.value}</span>
            <span className="w-10 text-right text-xs text-gray-500">
              {Math.round((segment.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------- Ranked bars (top stores, top products) ----------------

export type RankedItem = { label: string; value: number; display: string; sub?: string };

export function RankedBars({
  items,
  colorClass = "bg-green-600",
  emptyText = "No data yet",
}: {
  items: RankedItem[];
  colorClass?: string;
  emptyText?: string;
}) {
  const max = Math.max(0, ...items.map((item) => item.value));
  if (items.length === 0 || max === 0) return <EmptyChart text={emptyText} />;

  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium text-gray-900">
              <span className="mr-2 text-gray-400">{index + 1}.</span>
              {item.label}
            </span>
            <span className="shrink-0 font-bold text-gray-900">{item.display}</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full ${colorClass}`}
              style={{ width: `${Math.max((item.value / max) * 100, 3)}%` }}
            />
          </div>
          {item.sub && <p className="mt-1 text-xs text-gray-500">{item.sub}</p>}
        </li>
      ))}
    </ol>
  );
}

// Handy helper for the money charts
export function moneyTooltip(label: string, amount: number, extra?: string) {
  return `${label}: ${formatPrice(amount)}${extra ? ` · ${extra}` : ""}`;
}