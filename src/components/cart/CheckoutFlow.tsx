"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Store,
} from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import type { DeliveryInfo, Order, QuoteResult } from "@/types";
import { inputClass } from "@/components/auth/styles";
import PageHeader from "@/components/dashboard/PageHeader";
import ProductImage from "@/components/products/ProductImage";

type AddressErrors = Partial<Record<keyof DeliveryInfo, string>>;
type QuoteState = { key: string; data: QuoteResult | null; error: string } | null;
type PaymentMethod = "cod" | "online";

const PHONE_PATTERN = /^(?:\+?88)?01[3-9]\d{8}$/;

function Steps({ step }: { step: 1 | 2 }) {
  const base = "flex items-center gap-2 text-sm font-semibold";
  const circle = (active: boolean) =>
    `flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
      active ? "bg-green-700 text-white" : "bg-gray-200 text-gray-600"
    }`;

  return (
    <div className="mb-6 flex items-center gap-3">
      <div className={`${base} ${step >= 1 ? "text-green-800" : "text-gray-500"}`}>
        <span className={circle(step >= 1)}>1</span>
        Delivery Address
      </div>
      <span className="h-px w-10 bg-gray-300" />
      <div className={`${base} ${step >= 2 ? "text-green-800" : "text-gray-500"}`}>
        <span className={circle(step >= 2)}>2</span>
        Checkout
      </div>
    </div>
  );
}

export default function CheckoutFlow() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, ready, total: localTotal, count, clearCart, applyAvailability } = useCart();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [errors, setErrors] = useState<AddressErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [placing, setPlacing] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [done, setDone] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [quoteState, setQuoteState] = useState<QuoteState>(null);

  // The name box starts with the account name until the customer types something else
  const nameValue = name ?? session?.user?.name ?? "";

  const payloadItems = useMemo(
    () => items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    [items]
  );
  const quoteKey = `${payloadItems.map((i) => `${i.productId}:${i.quantity}`).join(",")}#${reloadKey}`;

  // If the customer comes back from the payment page with the Back button, unlock the button
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setRedirecting(false);
        setPlacing(false);
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // Ask the server for the verified prices when the checkout step opens
  useEffect(() => {
    if (step !== 2 || done || payloadItems.length === 0) return;

    let cancelled = false;
    const key = quoteKey;

    apiFetch<QuoteResult>("/api/orders/quote", {
      method: "POST",
      body: { items: payloadItems },
    })
      .then((data) => {
        if (!cancelled) setQuoteState({ key, data, error: "" });
      })
      .catch((error) => {
        if (cancelled) return;
        setQuoteState({
          key,
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : "Could not load the order summary. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [step, done, quoteKey, payloadItems]);

  const quoteLoading = step === 2 && quoteState?.key !== quoteKey;
  const quote = quoteState?.key === quoteKey ? quoteState.data : null;
  const quoteError = quoteState?.key === quoteKey ? quoteState.error : "";
  const issues = quote?.issues ?? [];

  const nameOf = (productId: string) =>
    items.find((item) => item.productId === productId)?.name ?? "A product";

  const fixCart = () => {
    issues.forEach((issue) =>
      applyAvailability(issue.productId, issue.type === "stock" ? (issue.available ?? 0) : 0)
    );
  };

  const validateAddress = () => {
    const next: AddressErrors = {};
    const cleanPhone = phone.replace(/[\s-]/g, "");

    if (nameValue.trim().length < 2 || nameValue.trim().length > 80) {
      next.name = "Name must be 2-80 characters";
    }
    if (!PHONE_PATTERN.test(cleanPhone)) {
      next.phone = "Enter a valid mobile number (for example 01712345678)";
    }
    if (address.trim().length < 10 || address.trim().length > 300) {
      next.address = "Address must be 10-300 characters";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleAddressSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateAddress()) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const placeOrder = async () => {
    if (placing || redirecting || !quote || issues.length > 0) return;

    setPlacing(true);
    const delivery = {
      name: nameValue.trim(),
      phone: phone.trim(),
      address: address.trim(),
    };

    try {
      if (paymentMethod === "online") {
        // The server keeps the stock aside and returns the SSLCommerz payment page address
        const result = await apiFetch<{ tranId: string; gatewayUrl: string }>(
          "/api/payments/init",
          { method: "POST", body: { items: payloadItems, delivery } }
        );
        setRedirecting(true);
        window.location.assign(result.gatewayUrl);
        return;
      }

      await apiFetch<{ message: string; orders: Order[] }>("/api/orders", {
        method: "POST",
        body: { items: payloadItems, delivery, paymentMethod: "cod" },
      });

      setDone(true);
      clearCart();
      toast.success("Order placed successfully!");
      router.push("/dashboard/orders");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errors) {
          setErrors(error.errors as AddressErrors);
          setStep(1);
        }
        toast.error(error.message);
        // The cart changed on the server, so ask for the verified prices again
        if (error.status === 409) setReloadKey((value) => value + 1);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setPlacing(false);
    }
  };

  const busy = placing || redirecting;

  if (!ready) {
    return (
      <>
        <PageHeader title="Checkout" />
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-green-100 bg-white px-6 py-20 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
        <h2 className="mt-4 text-xl font-bold text-gray-900">Order placed</h2>
        <p className="mt-1 text-sm text-gray-600">Taking you to your orders...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Checkout" />
        <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-20 text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-700">
            <ShoppingBasket className="h-10 w-10" />
          </span>
          <h2 className="mt-5 text-xl font-bold text-gray-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-gray-600">Add some products before you check out.</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </>
    );
  }

  const optionClass = (active: boolean) =>
    `flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
      active ? "border-green-600 bg-green-50" : "border-gray-200 bg-white hover:border-green-300"
    }`;

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Add your delivery address, then review and place your order."
      />
      <Steps step={step} />

      {/* Step 1: delivery address */}
      {step === 1 && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleAddressSubmit}
            noValidate
            className="space-y-5 rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-8 lg:col-span-2"
          >
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <MapPin className="h-5 w-5 text-green-700" />
              Delivery Address
            </h2>

            <div>
              <label htmlFor="customerName" className="mb-1.5 block text-sm font-medium text-gray-700">
                Customer name
              </label>
              <input
                id="customerName"
                value={nameValue}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name of the person receiving the order"
                className={inputClass}
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="contactNumber" className="mb-1.5 block text-sm font-medium text-gray-700">
                Contact number
              </label>
              <input
                id="contactNumber"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 01712345678"
                className={inputClass}
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="deliveryAddress" className="mb-1.5 block text-sm font-medium text-gray-700">
                Delivery address
              </label>
              <textarea
                id="deliveryAddress"
                rows={4}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, road, area and city"
                className={inputClass}
              />
              {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 active:scale-95"
              >
                Continue to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard/cart"
                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Cart
              </Link>
            </div>
          </form>

          <aside className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Your Cart</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Items</dt>
                <dd className="font-semibold text-gray-900">{count}</dd>
              </div>
              <div className="flex justify-between border-t border-gray-100 pt-3">
                <dt className="font-semibold text-gray-900">Items total</dt>
                <dd className="font-extrabold text-green-800">{formatPrice(localTotal)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-gray-500">
              Delivery charge and final amount are shown in the next step.
            </p>
          </aside>
        </div>
      )}

      {/* Step 2: review and place the order */}
      {step === 2 && (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Delivery address summary */}
            <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
                  <MapPin className="h-5 w-5 text-green-700" />
                  Delivering to
                </h2>
                <button
                  onClick={() => setStep(1)}
                  disabled={busy}
                  className="text-sm font-semibold text-green-700 hover:underline disabled:opacity-50"
                >
                  Edit
                </button>
              </div>
              <p className="mt-3 font-semibold text-gray-900">{nameValue.trim()}</p>
              <p className="text-sm text-gray-700">{phone.trim()}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-gray-700">{address.trim()}</p>
            </div>

            {/* Payment method */}
            <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-gray-900">Payment Method</h2>
              <div className="mt-3 space-y-3">
                <label className={optionClass(paymentMethod === "cod")}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    disabled={busy}
                    className="mt-1 h-4 w-4 accent-green-700"
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold text-gray-900">
                      <Banknote className="h-5 w-5 text-green-700" />
                      Cash on Delivery
                    </span>
                    <span className="mt-0.5 block text-sm text-gray-600">
                      Pay with cash when your groceries arrive.
                    </span>
                  </span>
                </label>

                <label className={optionClass(paymentMethod === "online")}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "online"}
                    onChange={() => setPaymentMethod("online")}
                    disabled={busy}
                    className="mt-1 h-4 w-4 accent-green-700"
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold text-gray-900">
                      <CreditCard className="h-5 w-5 text-green-700" />
                      Online Payment
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                        SSLCommerz
                      </span>
                    </span>
                    <span className="mt-0.5 block text-sm text-gray-600">
                      Pay securely with card, mobile banking or net banking.
                    </span>
                  </span>
                </label>
              </div>

              {paymentMethod === "online" && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-xs text-green-900">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  You will be taken to the secure SSLCommerz page. Your cart stays safe if you
                  cancel or the payment fails.
                </p>
              )}
            </div>

            {/* Problems found in the cart */}
            {issues.length > 0 && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-amber-900">
                  <AlertTriangle className="h-5 w-5" />
                  Some items need your attention
                </h2>
                <ul className="mt-3 space-y-1 text-sm text-amber-900">
                  {issues.map((issue) => (
                    <li key={issue.productId}>
                      <span className="font-semibold">{nameOf(issue.productId)}:</span>{" "}
                      {issue.message}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={fixCart}
                  className="mt-4 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
                >
                  Update my cart
                </button>
              </div>
            )}

            {/* Order items, grouped by store */}
            {quoteLoading && <div className="h-56 animate-pulse rounded-2xl bg-white" />}

            {quoteError && !quoteLoading && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <AlertTriangle className="mx-auto h-8 w-8 text-red-500" />
                <p className="mt-2 text-sm font-medium text-red-700">{quoteError}</p>
                <button
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Try again
                </button>
              </div>
            )}

            {quote?.groups.map((group) => (
              <div
                key={group.storeId}
                className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm"
              >
                <div className="flex items-center gap-2 border-b border-green-100 bg-green-50 px-5 py-3 text-sm font-bold text-green-900">
                  <Store className="h-4 w-4" />
                  {group.storeName}
                </div>

                <ul className="divide-y divide-gray-100">
                  {group.items.map((item) => (
                    <li key={item.productId} className="flex items-center gap-3 px-5 py-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          className="absolute inset-0 h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-600">
                          {formatPrice(item.finalPrice)} / {item.unit} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-gray-900">{formatPrice(item.lineTotal)}</p>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-1.5 border-t border-gray-100 bg-gray-50/60 px-5 py-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="text-gray-900">{formatPrice(group.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Discount</dt>
                    <dd className="text-green-700">- {formatPrice(group.discount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Delivery charge</dt>
                    <dd className="text-gray-900">
                      {group.deliveryCharge === 0 ? "Free" : formatPrice(group.deliveryCharge)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-200 pt-2 font-bold">
                    <dt className="text-gray-900">Store total</dt>
                    <dd className="text-gray-900">{formatPrice(group.total)}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          {/* Final summary */}
          <aside className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm lg:sticky lg:top-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

            {quote ? (
              <>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Items ({quote.summary.itemCount})</dt>
                    <dd className="text-gray-900">{formatPrice(quote.summary.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Discount</dt>
                    <dd className="text-green-700">- {formatPrice(quote.summary.discount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Delivery charge</dt>
                    <dd className="text-gray-900">
                      {quote.summary.deliveryCharge === 0
                        ? "Free"
                        : formatPrice(quote.summary.deliveryCharge)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-gray-100 pt-3 text-base">
                    <dt className="font-semibold text-gray-900">Final payable</dt>
                    <dd className="font-extrabold text-green-800">
                      {formatPrice(quote.summary.total)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-xs text-gray-500">
                  Delivery is {formatPrice(quote.delivery.charge)} per store. It is free when you
                  buy {formatPrice(quote.delivery.freeAbove)} or more from the same store.
                </p>
              </>
            ) : (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-5 animate-pulse rounded bg-gray-100" />
                ))}
              </div>
            )}

            <button
              onClick={placeOrder}
              disabled={busy || !quote || issues.length > 0}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:active:scale-100"
            >
              {redirecting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Opening the payment page...
                </>
              ) : placing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {paymentMethod === "online" ? "Preparing payment..." : "Placing order..."}
                </>
              ) : paymentMethod === "online" ? (
                `Pay ${quote ? formatPrice(quote.summary.total) : ""} with SSLCommerz`
              ) : (
                "Place Order"
              )}
            </button>
            <p className="mt-3 text-center text-xs text-gray-500">
              Payment: {paymentMethod === "online" ? "Online Payment (SSLCommerz)" : "Cash on Delivery"}
            </p>
          </aside>
        </div>
      )}
    </>
  );
}