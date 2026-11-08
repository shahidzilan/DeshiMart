import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { CircleAlert, ImageIcon, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/session";
import { getCartLines } from "@/features/cart/queries";
import { cartTotals } from "@/features/cart/types";
import { CheckoutForm } from "@/features/orders/checkout-form";
import { AVAILABLE_PAYMENT_METHODS } from "@/lib/payments";
import { formatBDT } from "@/lib/format";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { Eye } from "lucide-react";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

async function Checkout() {
  if (!hasSupabaseEnv()) {
    return (
      <EmptyState icon={Eye} title="Checkout is off in preview mode"
        description="Placing a real order needs accounts and the database. Once Supabase is connected, this page shows your delivery form and Cash on Delivery summary."
        action={<Button asChild variant="outline"><Link href="/cart">Back to cart</Link></Button>} />
    );
  }
  const session = await requireUser("/checkout");
  const lines = await getCartLines(session.userId);
  const totals = cartTotals(lines);

  if (lines.length === 0) {
    return (
      <EmptyState icon={ShoppingBag} title="Nothing to check out"
        description="Your cart is empty. Add something from the shop first."
        action={<Button asChild><Link href="/shop">Go to the shop</Link></Button>} />
    );
  }

  if (totals.problems.length > 0) {
    return (
      <EmptyState icon={CircleAlert} title="Some items need attention"
        description="One or more items in your cart are unavailable or exceed the stock left. Update your cart to continue."
        action={<Button asChild><Link href="/cart">Review cart</Link></Button>} />
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
      <CheckoutForm
        defaults={{ name: session.profile.full_name, phone: session.profile.phone ?? "" }}
        total={totals.subtotal}
        paymentMethods={AVAILABLE_PAYMENT_METHODS}
      />
      <aside className="h-fit rounded-md border border-ink p-5 lg:sticky lg:top-24">
        <h2 className="mb-4 text-2xl">Your order</h2>
        <ul className="divide-y divide-line">
          {lines.map((l) => (
            <li key={l.id} className="flex items-center gap-3 py-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-sm border border-line-strong">
                {l.image ? <Image src={l.image} alt="" fill sizes="48px" className="object-cover" /> :
                  <ImageIcon className="m-auto mt-4 size-4 text-ink/30" aria-hidden />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{l.name}</span>
                <span className="block text-xs text-ink-soft">{l.storeName} &middot; x {l.quantity}</span>
              </span>
              <span className="text-sm tabular-nums">{formatBDT(l.price * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-baseline justify-between border-t border-line-strong pt-4">
          <span>Total</span>
          <span className="font-heading text-3xl tabular-nums">{formatBDT(totals.subtotal)}</span>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {totals.stores > 1 ? `Items from ${totals.stores} stores may arrive separately. ` : ""}Delivery charge, if any, is collected by the vendor.
        </p>
      </aside>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
      <h1 className="mb-10 text-4xl md:text-5xl">Checkout</h1>
      <Suspense fallback={<Skeleton className="h-[560px] w-full" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}
