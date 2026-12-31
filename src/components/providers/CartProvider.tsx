"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { getEffectivePrice } from "@/lib/utils";

const STORAGE_KEY = "pixelmart_cart_v1";

type Listener = () => void;
const listeners = new Set<Listener>();
let cachedRaw: string | null = null;
let cachedItems: Product[] = [];
const EMPTY_ITEMS: Product[] = [];

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) emitChange();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getSnapshot(): Product[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_ITEMS;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? (parsed as Product[]) : EMPTY_ITEMS;
    return cachedItems;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): Product[] {
  return EMPTY_ITEMS;
}

function writeCart(next: Product[]) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedItems = next;
  window.localStorage.setItem(STORAGE_KEY, serialized);
  emitChange();
}

interface CartContextValue {
  items: Product[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  finalTotal: number;
  isInCart: (productId: string) => boolean;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isInCart = useCallback(
    (productId: string) => items.some((item) => item._id === productId),
    [items],
  );

  const addToCart = useCallback((product: Product) => {
    const current = getSnapshot();
    if (current.some((item) => item._id === product._id)) {
      toast.info("Already in your cart");
      return;
    }
    writeCart([...current, product]);
    toast.success(`${product.title} added to cart`);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    const current = getSnapshot();
    writeCart(current.filter((item) => item._id !== productId));
    toast.success("Removed from cart");
  }, []);

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const totals = useMemo(() => {
    let subtotal = 0;
    let finalTotal = 0;
    items.forEach((item) => {
      subtotal += item.price;
      finalTotal += getEffectivePrice(item.price, item.discountPrice);
    });
    return {
      subtotal,
      discountTotal: Math.max(0, subtotal - finalTotal),
      finalTotal,
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      subtotal: totals.subtotal,
      discountTotal: totals.discountTotal,
      finalTotal: totals.finalTotal,
      isInCart,
      addToCart,
      removeFromCart,
      clearCart,
    }),
    [items, totals, isInCart, addToCart, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
