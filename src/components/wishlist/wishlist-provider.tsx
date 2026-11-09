"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type WishlistContextValue = {
  ready: boolean;
  authed: boolean;
  has: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((data: { authed: boolean; ids: string[] }) => {
        setAuthed(Boolean(data.authed));
        setIds(new Set(data.ids ?? []));
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const has = useCallback((productId: string) => ids.has(productId), [ids]);

  const toggle = useCallback(
    async (productId: string) => {
      if (!authed) {
        window.location.href = "/sign-in?next=/account/wishlist";
        return;
      }
      const isIn = ids.has(productId);
      // Optimistic update
      setIds((prev) => {
        const next = new Set(prev);
        if (isIn) next.delete(productId);
        else next.add(productId);
        return next;
      });
      try {
        await fetch("/api/wishlist", {
          method: isIn ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      } catch {
        // Revert on failure
        setIds((prev) => {
          const next = new Set(prev);
          if (isIn) next.add(productId);
          else next.delete(productId);
          return next;
        });
      }
    },
    [authed, ids],
  );

  return (
    <WishlistContext.Provider value={{ ready, authed, has, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
