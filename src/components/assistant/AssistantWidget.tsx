"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { Bot, LogIn, RotateCcw, Send, ShoppingCart, Sparkles, Trash2, X } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useAssistantChat } from "@/hooks/useAssistantChat";
import type { Product } from "@/types";
import type { AssistantProduct } from "@/types/assistant";
import AssistantProductCard from "./AssistantProductCard";

const STARTERS = [
  "Make a weekly shopping list for 4 people",
  "What can I cook with chicken and tomatoes?",
  "How much rice and dal do I need for a week?",
  "Which products have the best discounts today?",
  "Suggest a healthy breakfast shopping list",
];

// The cart hook works with the full product type
function toProduct(product: AssistantProduct): Product {
  return {
    _id: product._id,
    name: product.name,
    description: "",
    category: product.category,
    unit: product.unit,
    price: product.price,
    discountPrice: product.discountPrice,
    finalPrice: product.finalPrice,
    discountPercent: product.discountPercent,
    stock: product.stock,
    image: product.image,
    storeId: product.storeId,
    storeName: product.storeName,
    createdAt: "",
    updatedAt: "",
  };
}

export default function AssistantWidget() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const { addItem } = useCart();
  const addToCart = useAddToCart();
  const { messages, sending, send, retry, clear } = useAssistantChat(user?.id);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Always show the newest message
  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [open, messages, sending]);

  // Escape closes the panel
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || sending) return;
    send(value);
    setInput("");
  };

  const handleAdd = (product: AssistantProduct) => {
    addToCart(toProduct(product), Math.max(1, product.suggestedQuantity));
  };

  // Adds every suggested product with the suggested quantity
  const addAll = (products: AssistantProduct[]) => {
    if (!user) return;
    if (user.role !== "customer") {
      toast.error("Only customer accounts can add items to the cart");
      return;
    }

    const available = products.filter((product) => product.suggestedQuantity > 0);
    available.forEach((product) =>
      addItem(
        {
          productId: product._id,
          name: product.name,
          image: product.image,
          price: product.finalPrice,
          unit: product.unit,
          storeId: product.storeId,
          storeName: product.storeName,
          stock: product.stock,
        },
        product.suggestedQuantity
      )
    );
    toast.success(`${available.length} items added to your cart`);
  };

  const lastIndex = messages.length - 1;
  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <>
      {/* Floating button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open the AI grocery assistant"
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-green-700 px-4 py-3.5 text-sm font-bold text-white shadow-xl transition hover:bg-green-800 active:scale-95 sm:bottom-6 sm:right-6"
        >
          <Sparkles className="h-5 w-5" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <section
          role="dialog"
          aria-label="GreenBasket AI assistant"
          className="fixed bottom-2 right-2 z-40 flex h-[min(640px,calc(100dvh-1rem))] w-[calc(100vw-1rem)] max-w-md flex-col overflow-hidden rounded-3xl border border-green-100 bg-white shadow-2xl sm:bottom-6 sm:right-6"
        >
          {/* Header */}
          <header className="flex items-center gap-3 bg-green-800 px-4 py-3 text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Bot className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-sm font-bold">GreenBasket Assistant</h2>
              <p className="truncate text-xs text-green-100">AI grocery helper</p>
            </div>
            {messages.length > 0 && (
              <button
                onClick={clear}
                disabled={sending}
                aria-label="Clear the chat"
                title="Clear the chat"
                className="flex h-9 w-9 items-center justify-center rounded-full text-green-100 transition hover:bg-white/15 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={() => setOpen(false)}
              aria-label="Close the assistant"
              className="flex h-9 w-9 items-center justify-center rounded-full text-green-100 transition hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto bg-green-50/40 px-4 py-4">
            {isPending && <div className="h-16 animate-pulse rounded-2xl bg-white" />}

            {/* Visitors must log in first */}
            {!isPending && !user && (
              <div className="rounded-2xl border border-green-100 bg-white p-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <LogIn className="h-7 w-7" />
                </span>
                <h3 className="mt-3 font-bold text-gray-900">Log in to chat</h3>
                <p className="mt-1 text-sm text-gray-600">
                  Ask for shopping lists, meal ideas and product suggestions after you log in.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Link
                    href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
                    className="rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-xl border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-50"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {user && (
              <>
                {/* Welcome */}
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm text-gray-800 shadow-sm">
                  Hi {firstName}! I am your GreenBasket assistant. I can build shopping lists, suggest
                  meals, find alternatives for out of stock items and explain quantities. What do you
                  need today?
                </div>

                {messages.length === 0 && (
                  <div className="flex flex-wrap gap-2">
                    {STARTERS.map((starter) => (
                      <button
                        key={starter}
                        onClick={() => submit(starter)}
                        disabled={sending}
                        className="rounded-full border border-green-300 bg-white px-3 py-2 text-left text-xs font-medium text-green-800 transition hover:bg-green-50 disabled:opacity-50"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                )}

                {messages.map((message, index) => {
                  if (message.role === "user") {
                    return (
                      <div key={message.id} className="flex justify-end">
                        <p className="max-w-[88%] whitespace-pre-line rounded-2xl rounded-tr-sm bg-green-700 px-4 py-2.5 text-sm text-white">
                          {message.content}
                        </p>
                      </div>
                    );
                  }

                  const products = message.products ?? [];
                  const addable = products.filter((product) => product.suggestedQuantity > 0);

                  return (
                    <div key={message.id} className="space-y-3">
                      <div
                        className={`max-w-[92%] whitespace-pre-line rounded-2xl rounded-tl-sm px-4 py-3 text-sm shadow-sm ${
                          message.error
                            ? "border border-red-200 bg-red-50 text-red-800"
                            : "bg-white text-gray-800"
                        }`}
                      >
                        {message.content}
                        {message.error && index === lastIndex && (
                          <button
                            onClick={retry}
                            disabled={sending}
                            className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Try again
                          </button>
                        )}
                      </div>

                      {products.length > 0 && (
                        <div className="space-y-2">
                          {products.map((product) => (
                            <AssistantProductCard
                              key={product._id}
                              product={product}
                              onAdd={handleAdd}
                              onNavigate={() => setOpen(false)}
                            />
                          ))}

                          {addable.length >= 2 && (
                            <button
                              onClick={() => addAll(products)}
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-700 bg-white px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
                            >
                              <ShoppingCart className="h-4 w-4" />
                              Add all {addable.length} items to cart
                            </button>
                          )}
                          <p className="text-[11px] text-gray-500">
                            Prices and stock are checked live.
                          </p>
                        </div>
                      )}

                      {index === lastIndex && !sending && (message.followUps?.length ?? 0) > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {message.followUps?.map((followUp) => (
                            <button
                              key={followUp}
                              onClick={() => submit(followUp)}
                              className="rounded-full border border-green-300 bg-white px-3 py-1.5 text-xs font-medium text-green-800 transition hover:bg-green-50"
                            >
                              {followUp}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Loading indicator */}
                {sending && (
                  <div className="flex w-fit items-center gap-2 rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
                    <span className="flex gap-1" aria-hidden="true">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-green-600" />
                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-green-600"
                        style={{ animationDelay: "150ms" }}
                      />
                      <span
                        className="h-2 w-2 animate-bounce rounded-full bg-green-600"
                        style={{ animationDelay: "300ms" }}
                      />
                    </span>
                    Thinking...
                  </div>
                )}
              </>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          {user && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submit(input);
              }}
              className="border-t border-gray-100 bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  maxLength={500}
                  placeholder="Ask about groceries, meals or quantities"
                  aria-label="Message to the assistant"
                  className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || sending}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white transition hover:bg-green-800 active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-gray-500">
                AI answers can be wrong. Please check prices and stock on the product page.
              </p>
            </form>
          )}
        </section>
      )}
    </>
  );
}