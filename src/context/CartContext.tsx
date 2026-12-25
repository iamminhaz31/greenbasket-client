"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "@/lib/auth-client";

export type CartItem = {
  productId: string;
  name: string;
  image: string;
  price: number; // price per unit after discount
  unit: string;
  storeId: string;
  storeName: string;
  stock: number;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean; // true after the saved cart of the logged-in user is loaded
  count: number;
  total: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  applyAvailability: (productId: string, available: number) => void;
  clearCart: () => void;
};

// The cart together with the key of the user it belongs to
type CartState = { key: string | null; items: CartItem[] };

const CartContext = createContext<CartContextValue | null>(null);

// One shared empty list, so an empty cart does not change on every render
const NO_ITEMS: CartItem[] = [];

function readCart(key: string): CartItem[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const storageKey = userId ? `greenbasket_cart_${userId}` : null;

  const [state, setState] = useState<CartState>({ key: null, items: [] });

  // When a user logs in or out, the matching saved cart is loaded.
  // React allows this while rendering, so no effect is needed.
  if (state.key !== storageKey) {
    setState({ key: storageKey, items: storageKey ? readCart(storageKey) : [] });
  }

  const items = state.key === storageKey ? state.items : NO_ITEMS;

  // Save after every change
  useEffect(() => {
    if (!storageKey || state.key !== storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(state.items));
    } catch {
      // Storage can be full or blocked; the cart still works in memory
    }
  }, [state, storageKey]);

  const update = useCallback((change: (current: CartItem[]) => CartItem[]) => {
    setState((prev) => ({ ...prev, items: change(prev.items) }));
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      if (item.stock < 1) return;
      update((prev) => {
        const existing = prev.find((i) => i.productId === item.productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === item.productId
              ? {
                  ...i,
                  ...item,
                  quantity: Math.min(i.quantity + quantity, item.stock),
                }
              : i
          );
        }
        return [...prev, { ...item, quantity: Math.min(quantity, item.stock) }];
      });
    },
    [update]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      update((prev) =>
        prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.max(1, Math.min(quantity, i.stock)) }
            : i
        )
      );
    },
    [update]
  );

  const removeItem = useCallback(
    (productId: string) => {
      update((prev) => prev.filter((i) => i.productId !== productId));
    },
    [update]
  );

  // Used when the server says a product has less stock than the cart expects
  const applyAvailability = useCallback(
    (productId: string, available: number) => {
      update((prev) =>
        available <= 0
          ? prev.filter((i) => i.productId !== productId)
          : prev.map((i) =>
              i.productId === productId
                ? { ...i, stock: available, quantity: Math.min(i.quantity, available) }
                : i
            )
      );
    },
    [update]
  );

  const clearCart = useCallback(() => update(() => []), [update]);

  const ready = Boolean(storageKey);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      applyAvailability,
      clearCart,
    }),
    [items, ready, addItem, updateQuantity, removeItem, applyAvailability, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}