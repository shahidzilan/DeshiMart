"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";
import { toast } from "sonner";
import {
  addToCartAction,
  getCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from "./actions";
import { cartTotals, type CartLine } from "./types";

type CartContextValue = {
  lines: CartLine[];
  loggedIn: boolean | null;
  open: boolean;
  setOpen: (open: boolean) => void;
  pending: boolean;
  add: (productId: string, quantity: number, name: string) => Promise<boolean>;
  update: (itemId: string, quantity: number) => void;
  remove: (itemId: string) => void;
  refresh: () => void;
  totals: ReturnType<typeof cartTotals>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const refresh = useCallback(() => {
    getCartAction()
      .then((r) => {
        setLoggedIn(r.loggedIn);
        setLines(r.lines);
      })
      .catch(() => setLoggedIn(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);


  const add = useCallback(
    async (productId: string, quantity: number, name: string) => {
      const pathname = window.location.pathname;
      if (loggedIn === false) {
        toast("Log in to add items to your cart");
        router.push(`/login?next=${encodeURIComponent(pathname)}`);
        return false;
      }
      const res = await addToCartAction(productId, quantity);
      if (!res.ok) {
        if (/log in/i.test(res.error)) {
          router.push(`/login?next=${encodeURIComponent(pathname)}`);
        }
        toast.error(res.error);
        return false;
      }
      setLines(res.data ?? []);
      setOpen(true);
      toast.success("Added to cart", { description: `${name}, ${quantity}` });
      return true;
    },
    [loggedIn, router]
  );

  const update = useCallback((itemId: string, quantity: number) => {
    setLines((prev) => prev.map((l) => (l.id === itemId ? { ...l, quantity } : l)));
    startTransition(async () => {
      const res = await updateCartItemAction(itemId, quantity);
      if (res.ok) setLines(res.data ?? []);
      else toast.error(res.error);
    });
  }, []);

  const remove = useCallback((itemId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== itemId));
    startTransition(async () => {
      const res = await removeCartItemAction(itemId);
      if (res.ok) setLines(res.data ?? []);
      else toast.error(res.error);
    });
  }, []);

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
