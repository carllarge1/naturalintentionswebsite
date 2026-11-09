"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  key: string; // `${productId}:${variantId ?? ""}`
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantLabel: string | null;
  priceCents: number;
  imagePath: string | null;
  weightGrams: number | null;
  maxStock: number | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotalCents: number;
  discountCode: string | null;
  discountCents: number;
  applyDiscount: (code: string, cents: number) => void;
  clearDiscount: () => void;
  addItem: (item: Omit<CartItem, "quantity" | "key">, qty?: number) => void;
  updateQuantity: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "ni-cart-v1";
const CartContext = createContext<CartContextValue | null>(null);

function clampQty(qty: number, max: number | null) {
  const n = Math.max(1, Math.floor(qty) || 1);
  return max && max > 0 ? Math.min(n, max) : n;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const [discountCents, setDiscountCents] = useState(0);

  const resetDiscount = useCallback(() => {
    setDiscountCode(null);
    setDiscountCents(0);
  }, []);

  // Load persisted cart on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      /* ignore unavailable storage */
    }
    setHydrated(true);
  }, []);

  // Persist on change (after hydration).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, hydrated]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity" | "key">, qty = 1) => {
      resetDiscount();
      const key = `${item.productId}:${item.variantId ?? ""}`;
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: clampQty(i.quantity + qty, i.maxStock) }
              : i,
          );
        }
        return [...prev, { ...item, key, quantity: clampQty(qty, item.maxStock) }];
      });
    },
    [resetDiscount],
  );

  const updateQuantity = useCallback(
    (key: string, qty: number) => {
      resetDiscount();
      setItems((prev) =>
        prev.map((i) =>
          i.key === key ? { ...i, quantity: clampQty(qty, i.maxStock) } : i,
        ),
      );
    },
    [resetDiscount],
  );

  const removeItem = useCallback(
    (key: string) => {
      resetDiscount();
      setItems((prev) => prev.filter((i) => i.key !== key));
    },
    [resetDiscount],
  );

  const clear = useCallback(() => {
    resetDiscount();
    setItems([]);
  }, [resetDiscount]);

  const applyDiscount = useCallback((code: string, cents: number) => {
    setDiscountCode(code);
    setDiscountCents(cents);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.quantity, 0);
    const subtotalCents = items.reduce(
      (n, i) => n + i.priceCents * i.quantity,
      0,
    );
    return {
      items,
      hydrated,
      count,
      subtotalCents,
      discountCode,
      discountCents,
      applyDiscount,
      clearDiscount: resetDiscount,
      addItem,
      updateQuantity,
      removeItem,
      clear,
    };
  }, [
    items,
    hydrated,
    discountCode,
    discountCents,
    applyDiscount,
    resetDiscount,
    addItem,
    updateQuantity,
    removeItem,
    clear,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
