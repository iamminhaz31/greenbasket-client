"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RotateCcw,
  ShoppingBasket,
  XCircle,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useCart } from "@/context/CartContext";
import { formatDateTime, formatPrice } from "@/lib/format";

type Mode = "success" | "fail" | "cancel";

type PaymentStatus = {
  tranId: string;
  status:
    | "pending"
    | "processing"
    | "paid"
    | "failed"
    | "cancelled"
    | "expired"
    | "refund_required";
  amount: number;
  paidAt: string | null;
  orders: { _id: string; orderNumber: string; storeName: string; total: number }[];
};

type View =
  | { kind: "loading" }
  | { kind: "done"; data: PaymentStatus }
  | { kind: "error"; message: string };

type PaymentResultProps = {
  mode: Mode;
  tranId: string;
  reason?: string;
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-95";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50";

function Card({
  icon,
  tone,
  title,
  children,
}: {
  icon: React.ReactNode;
  tone: "green" | "red" | "amber";
  title: string;
  children: React.ReactNode;
}) {
  const circle = {
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-600",
    amber: "bg-amber-100 text-amber-700",
  }[tone];

  return (
    <div className="rounded-3xl border border-green-100 bg-white p-8 text-center shadow-sm sm:p-10">
      <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${circle}`}>
        {icon}
      </span>
      <h1 className="mt-5 text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
      {children}
    </div>
  );
}

function TransactionLine({ tranId }: { tranId: string }) {
  if (!tranId) return null;
  return (
    <p className="mt-3 break-all text-xs text-gray-500">
      Transaction ID: <span className="font-mono">{tranId}</span>
    </p>
  );
}

export default function PaymentResult({ mode, tranId, reason }: PaymentResultProps) {
  const { ready, clearCart } = useCart();
  const [view, setView] = useState<View>({ kind: "loading" });

  // After a payment the server may need a few seconds, so check the status again and again
  useEffect(() => {
    if (mode !== "success" || !tranId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const check = async (attempt: number) => {
      try {
        const data = await apiFetch<PaymentStatus>(`/api/payments/${encodeURIComponent(tranId)}`);
        if (cancelled) return;

        const waiting = data.status === "processing" || data.status === "pending";
        if (waiting && attempt < 8) {
          timer = setTimeout(() => check(attempt + 1), 2000);
          return;
        }
        setView({ kind: "done", data });
      } catch (error) {
        if (cancelled) return;
        setView({
          kind: "error",
          message:
            error instanceof ApiError
              ? error.message
              : "Could not check your payment. Please try again.",
        });
      }
    };

    check(0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, tranId]);

  // The cart is cleared once, only after the payment is really confirmed
  const paid = view.kind === "done" && view.data.status === "paid";
  useEffect(() => {
    if (!paid || !ready || !tranId) return;

    const key = `greenbasket_paid_${tranId}`;
    try {
      if (!localStorage.getItem(key)) {
        clearCart();
        localStorage.setItem(key, "1");
      }
    } catch {
      clearCart();
    }
  }, [paid, ready, tranId, clearCart]);

  // ---- Cancelled by the customer ----
  if (mode === "cancel") {
    return (
      <Card icon={<XCircle className="h-10 w-10" />} tone="amber" title="Payment cancelled">
        <p className="mt-2 text-gray-600">
          You cancelled the payment, so no money was taken and no order was placed. Your cart is
          still saved.
        </p>
        <TransactionLine tranId={tranId} />
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/checkout" className={primaryButton}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Link>
          <Link href="/dashboard/cart" className={secondaryButton}>
            Back to Cart
          </Link>
        </div>
      </Card>
    );
  }

  // ---- Failed ----
  if (mode === "fail") {
    const refund = reason === "refund";
    const invalid = reason === "invalid";
    const problem = reason === "error";

    return (
      <Card
        icon={<AlertTriangle className="h-10 w-10" />}
        tone={refund || problem ? "amber" : "red"}
        title={refund ? "Payment received, order not placed" : "Payment was not completed"}
      >
        <p className="mt-2 text-gray-600">
          {refund
            ? "Your payment went through, but some items sold out while you were paying. We will refund the full amount. Please keep your transaction ID and contact support."
            : invalid
              ? "We could not verify this payment, so no order was placed. If money left your account, please contact support with your transaction ID."
              : problem
                ? "Something went wrong while we finished your order. If money left your account, it will be confirmed shortly, or contact support with your transaction ID."
                : "The payment failed, so no money was taken and no order was placed. Your cart is still saved."}
        </p>
        <TransactionLine tranId={tranId} />
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/orders" className={primaryButton}>
            <ClipboardList className="h-4 w-4" />
            Check My Orders
          </Link>
          <Link href="/dashboard/checkout" className={secondaryButton}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Link>
        </div>
      </Card>
    );
  }

  // ---- Success page ----
  if (!tranId) {
    return (
      <Card icon={<AlertTriangle className="h-10 w-10" />} tone="amber" title="Payment not found">
        <p className="mt-2 text-gray-600">We could not find the payment you are looking for.</p>
        <div className="mt-8 flex justify-center">
          <Link href="/dashboard/orders" className={primaryButton}>
            Go to My Orders
          </Link>
        </div>
      </Card>
    );
  }

  if (view.kind === "loading") {
    return (
      <Card
        icon={<Loader2 className="h-10 w-10 animate-spin" />}
        tone="green"
        title="Confirming your payment..."
      >
        <p className="mt-2 text-gray-600">
          Please wait a moment. Do not close or refresh this page.
        </p>
        <TransactionLine tranId={tranId} />
      </Card>
    );
  }

  if (view.kind === "error") {
    return (
      <Card icon={<AlertTriangle className="h-10 w-10" />} tone="red" title="Could not check payment">
        <p className="mt-2 text-gray-600">{view.message}</p>
        <TransactionLine tranId={tranId} />
        <div className="mt-8 flex justify-center">
          <Link href="/dashboard/orders" className={primaryButton}>
            Check My Orders
          </Link>
        </div>
      </Card>
    );
  }

  const { data } = view;

  if (data.status === "paid") {
    return (
      <Card icon={<CheckCircle2 className="h-10 w-10" />} tone="green" title="Payment successful">
        <p className="mt-2 text-gray-600">
          Thank you! We received {formatPrice(data.amount)}
          {data.paidAt ? ` on ${formatDateTime(data.paidAt)}` : ""}, and your order has been sent to
          the store.
        </p>
        <TransactionLine tranId={data.tranId} />

        {data.orders.length > 0 && (
          <ul className="mx-auto mt-6 max-w-md divide-y divide-gray-100 rounded-2xl border border-green-100 text-left">
            {data.orders.map((order) => (
              <li key={order._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900">{order.orderNumber}</p>
                  <p className="truncate text-xs text-gray-600">{order.storeName}</p>
                </div>
                <p className="text-sm font-bold text-green-800">{formatPrice(order.total)}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/dashboard/orders" className={primaryButton}>
            <ClipboardList className="h-4 w-4" />
            View My Orders
          </Link>
          <Link href="/shop" className={secondaryButton}>
            <ShoppingBasket className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>
      </Card>
    );
  }

  if (data.status === "refund_required") {
    return (
      <Card
        icon={<AlertTriangle className="h-10 w-10" />}
        tone="amber"
        title="Payment received, order not placed"
      >
        <p className="mt-2 text-gray-600">
          Some items sold out while you were paying. We will refund the full amount. Please keep
          your transaction ID and contact support.
        </p>
        <TransactionLine tranId={data.tranId} />
        <div className="mt-8 flex justify-center">
          <Link href="/dashboard/orders" className={primaryButton}>
            Go to My Orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>
    );
  }

  // Still pending after waiting, or the payment ended without success
  const ended = ["failed", "cancelled", "expired"].includes(data.status);
  return (
    <Card
      icon={<AlertTriangle className="h-10 w-10" />}
      tone={ended ? "red" : "amber"}
      title={ended ? "Payment was not completed" : "We could not confirm your payment yet"}
    >
      <p className="mt-2 text-gray-600">
        {ended
          ? "This payment did not complete, so no order was placed. Your cart is still saved."
          : "Your payment is still being checked. Please look at My Orders in a few minutes. If money left your account, it will be confirmed automatically."}
      </p>
      <TransactionLine tranId={data.tranId} />
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/dashboard/orders" className={primaryButton}>
          Check My Orders
        </Link>
        {ended && (
          <Link href="/dashboard/checkout" className={secondaryButton}>
            <RotateCcw className="h-4 w-4" />
            Try again
          </Link>
        )}
      </div>
    </Card>
  );
}