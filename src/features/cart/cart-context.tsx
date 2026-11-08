"use client";

import { Suspense, createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import {
  addToCartAction,
  getCartAction,
  mergeGuestCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "./actions";
import { cartTotals, type CartLine } from "./types";

/** No database keys: everything runs on sample data so the UI can be previewed. */
export const PREVIEW_MODE = !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type AddMeta = Omit<CartLine, "id" | "productId" | "quantity" | "name" | "available">;

// ---- Guest cart: kept in this browser until the customer logs in, then merged into their account ----
const STORAGE_KEY = "haat-guest-cart";

function readGuestCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartLine[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(lines: CartLine[]) {
  try {
    if (lines.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode or storage blocked: the cart still works for this visit */
  }
}

type CartContextValue = {
  lines: CartLine[];
  /** null while loading, false for guests */
  loggedIn: boolean | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  pending: boolean;
  add: (productId: string, quantity: number, name: string, meta?: AddMeta) => Promise<boolean>;
  update: (itemId: string, quantity: number) => void;
  remove: (itemId: string) => void;
  refresh: () => void;
  totals: ReturnType<typeof cartTotals>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const isGuest = PREVIEW_MODE || loggedIn === false;
  // The saved guest cart is only written after it has been read back, so a page load never wipes it.
  const [restored, setRestored] = useState(false);

  const refresh = useCallback(() => {
    if (PREVIEW_MODE) {
      Promise.resolve().then(() => {
        setLoggedIn(false);
        setLines(readGuestCart());
        setRestored(true);
      });
      return;
    }
    getCartAction()
      .then(async (r) => {
        if (!r.loggedIn) {
          setLoggedIn(false);
          setLines(readGuestCart());
          setRestored(true);
          return;
        }
        setLoggedIn(true);
        const guest = readGuestCart();
        if (guest.length === 0) {
          setLines(r.lines);
          return;
        }
        // Just logged in with items from browsing: move them into the account cart.
        const merged = await mergeGuestCartAction(guest.map((l) => ({ productId: l.productId, quantity: l.quantity })));
        writeGuestCart([]);
        if (merged.ok) {
          setLines(merged.data ?? r.lines);
          toast.success("Your cart was saved to your account");
        } else {
          setLines(r.lines);
          toast.error(merged.error);
        }
      })
      .catch(() => {
        setLoggedIn(false);
        setLines(readGuestCart());
        setRestored(true);
      });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Keep the guest cart in the browser so it survives page loads.
  useEffect(() => {
    if (isGuest && restored) writeGuestCart(lines);
  }, [isGuest, restored, lines]);

  const add = useCallback(
    async (productId: string, quantity: number, name: string, meta?: AddMeta) => {
      if (isGuest) {
        if (!meta) return false;
        let capped = false;
        setLines((prev) => {
          const existing = prev.find((l) => l.productId === productId);
          if (existing) {
            const next = Math.min(meta.stock, existing.quantity + quantity);
            capped = next < existing.quantity + quantity;
            return prev.map((l) => (l.productId === productId ? { ...l, ...meta, quantity: next } : l));
          }
          return [...prev, { ...meta, id: `guest-${productId}`, productId, name, quantity, available: true }];
        });
        setOpen(true);
        if (capped) toast(`Only ${meta.stock} available`, { description: name });
        else toast.success("Added to cart", { description: `${name}, ${quantity}` });
        return true;
      }
      const res = await addToCartAction(productId, quantity);
      if (!res.ok) {
        toast.error(res.error);
        return false;
      }
      setLines(res.data ?? []);
      setOpen(true);
      toast.success("Added to cart", { description: `${name}, ${quantity}` });
      return true;
    },
    [isGuest]
  );

  const update = useCallback(
    (itemId: string, quantity: number) => {
      setLines((prev) => prev.map((l) => (l.id === itemId ? { ...l, quantity } : l)));
      if (isGuest) return;
      startTransition(async () => {
        const res = await updateCartItemAction(itemId, quantity);
        if (res.ok) setLines(res.data ?? []);
        else toast.error(res.error);
      });
    },
    [isGuest]
  );

  const remove = useCallback(
    (itemId: string) => {
      setLines((prev) => prev.filter((l) => l.id !== itemId));
      if (isGuest) return;
      startTransition(async () => {
        const res = await removeCartItemAction(itemId);
        if (res.ok) setLines(res.data ?? []);
        else toast.error(res.error);
      });
    },
    [isGuest]
  );

  const value = useMemo<CartContextValue>(
    () => ({ lines, loggedIn, open, setOpen, pending, add, update, remove, refresh, totals: cartTotals(lines) }),
    [lines, loggedIn, open, pending, add, update, remove, refresh]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <Suspense fallback={null}>
        <CartSync refresh={refresh} />
      </Suspense>
    </CartContext.Provider>
  );
}

/** After checkout the server clears the cart; resync when landing on an order page. */
function CartSync({ refresh }: { refresh: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/orders")) refresh();
  }, [pathname, refresh]);
  return null;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
