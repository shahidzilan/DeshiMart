"use client";

import Link from "next/link";
import { CircleAlert, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/features/cart/cart-context";
import { CartLines } from "@/features/cart/cart-lines";
import { formatBDT } from "@/lib/format";

export default function CartPage() {
  const { lines, totals, loggedIn } = useCart();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
      <h1 className="mb-8 text-4xl md:text-5xl">Your cart</h1>
      {loggedIn === null ? (
        <Skeleton className="h-64 w-full" />
      ) : lines.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse handicrafts, GI products and fresh farm goods from vendors across Bangladesh."
          action={<Button asChild><Link href="/shop">Start shopping</Link></Button>}
        />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
          <CartLines />
          <aside className="h-fit space-y-4 rounded-md border border-ink p-5 lg:sticky lg:top-24">
            <h2 className="text-2xl">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-ink-soft">Items</dt><dd className="tabular-nums">{totals.count}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Stores</dt><dd className="tabular-nums">{totals.stores}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Delivery</dt><dd>Arranged by each vendor</dd></div>
            </dl>
            <div className="flex items-baseline justify-between border-t border-line-strong pt-4">
              <span>Subtotal</span>
              <span className="font-heading text-3xl tabular-nums">{formatBDT(totals.subtotal)}</span>
            </div>
            {totals.problems.length > 0 && (
              <p className="flex items-start gap-2 text-sm" role="alert">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                Fix the items marked above before checking out.
              </p>
            )}
            {totals.problems.length > 0 ? (
              <Button size="lg" className="w-full" disabled>Checkout</Button>
            ) : loggedIn === false ? (
              <>
                <Button asChild size="lg" className="w-full"><Link href="/login?next=/cart">Log in to check out</Link></Button>
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link href="/signup?role=customer&next=/cart">Create an account</Link>
                </Button>
                <p className="text-sm text-ink-soft">You only need an account to place the order. Your cart is kept.</p>
              </>
            ) : (
              <Button asChild size="lg" className="w-full"><Link href="/checkout">Checkout</Link></Button>
            )}
            <p className="text-sm text-ink-soft">You pay in cash when your order arrives.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
