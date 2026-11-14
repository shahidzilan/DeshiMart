"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatBDT } from "@/lib/format";
import { useCart } from "./cart-context";
import { CartLines } from "./cart-lines";

export function CartButton() {
  const { totals, setOpen } = useCart();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative size-11"
      onClick={() => setOpen(true)}
      aria-label={`Open cart, ${totals.count} item${totals.count === 1 ? "" : "s"}`}
    >
      <ShoppingBag className="size-5" aria-hidden />
      {totals.count > 0 && (
        <span key={totals.count} className="pop absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-sm bg-forest px-1 text-[11px] font-medium text-paper tabular-nums">
          {totals.count > 99 ? "99+" : totals.count}
        </span>
      )}
    </Button>
  );
}

export function CartDrawer() {
  const { open, setOpen, lines, totals, loggedIn } = useCart();
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md" onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader className="border-b border-line">
          <SheetTitle className="font-heading text-2xl">Your cart</SheetTitle>
          <SheetDescription>
            {lines.length === 0
              ? "Nothing here yet"
              : `${totals.count} item${totals.count === 1 ? "" : "s"} from ${totals.stores} store${totals.stores === 1 ? "" : "s"}`}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start gap-4 p-4">
            <span className="flex size-12 items-center justify-center rounded-md border border-line-strong">
              <ShoppingBag className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-heading text-2xl">Your cart is empty</p>
              <p className="text-ink-soft">
                Browse the three categories and add something you like.
              </p>
            </div>
            <Button asChild onClick={close}>
              <Link href="/shop">Start shopping</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-2">
              <CartLines onNavigate={close} />
            </div>
            <SheetFooter className="border-t border-line">
              <div className="flex items-baseline justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-heading text-2xl tabular-nums">{formatBDT(totals.subtotal)}</span>
              </div>
              <p className="text-sm text-ink-soft">Pay in cash when your order arrives.</p>
              <Button asChild size="lg" className="w-full" onClick={close}>
                {loggedIn === false ? (
                  <Link href="/login?next=/cart">Log in to check out</Link>
                ) : (
                  <Link href="/checkout" aria-disabled={totals.problems.length > 0}>Checkout</Link>
                )}
              </Button>
              {loggedIn === false && (
                <p className="text-center text-sm text-ink-soft">
                  New here?{" "}
                  <Link href="/signup?role=customer&next=/cart" onClick={close} className="font-medium text-forest underline underline-offset-4">
                    Create an account
                  </Link>
                  . Your cart is kept.
                </p>
              )}
              <Button asChild variant="outline" className="w-full" onClick={close}>
                <Link href="/cart">View full cart</Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
