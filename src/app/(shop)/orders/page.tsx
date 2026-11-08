import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { Eye } from "lucide-react";
import type { Order } from "@/types/db";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

async function OrdersList() {
  if (!hasSupabaseEnv()) {
    return (
      <EmptyState icon={Eye} title="Orders appear once the database is connected"
        description="In preview mode there are no accounts, so there are no orders to show yet."
        action={<Button asChild><Link href="/shop">Browse the shop</Link></Button>} />
    );
  }
  const session = await requireUser("/orders");
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, total_amount, status, created_at, order_items(count)")
    .eq("customer_id", session.userId)
    .order("created_at", { ascending: false });
  const orders = (data ?? []) as (Pick<Order, "id" | "order_number" | "total_amount" | "status" | "created_at"> & {
    order_items: { count: number }[];
  })[];

  if (orders.length === 0) {
    return (
      <EmptyState icon={Package} title="No orders yet"
        description="When you place an order it will appear here, with its delivery status."
        action={<Button asChild><Link href="/shop">Start shopping</Link></Button>} />
    );
  }

  return (
    <ul className="divide-y divide-line rounded-md border border-line-strong">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/orders/${o.id}`} className="group flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-line/50">
            <div>
              <p className="font-heading text-xl">{o.order_number}</p>
              <p className="text-sm text-ink-soft">
                {new Date(o.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                {" "}&middot; {o.order_items[0]?.count ?? 0} item{o.order_items[0]?.count === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="tabular-nums">{formatBDT(Number(o.total_amount))}</span>
              <StatusBadge status={o.status} />
              <ArrowRight className="size-4" aria-hidden />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function OrdersPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 md:px-8">
      <h1 className="mb-8 text-4xl md:text-5xl">My orders</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <OrdersList />
      </Suspense>
    </div>
  );
}
