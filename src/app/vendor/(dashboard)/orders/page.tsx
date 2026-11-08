import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MapPin, Phone, ShoppingCart } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatPricePerUnit } from "@/lib/format";
import { ItemStatusControl } from "@/features/orders/item-status-control";
import { cn } from "@/lib/utils";
import type { Order, OrderItem } from "@/types/db";

export const metadata: Metadata = { title: "Orders" };

const TABS = [
  { key: "open", label: "To handle", statuses: ["pending", "confirmed", "shipped"] },
  { key: "delivered", label: "Delivered", statuses: ["delivered"] },
  { key: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
  { key: "all", label: "All", statuses: [] },
] as const;

type Row = OrderItem & {
  orders: Pick<Order, "order_number" | "created_at" | "delivery_name" | "delivery_phone" | "delivery_address" | "delivery_district" | "delivery_note"> | null;
};

async function VendorOrders({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { store } = await requireApprovedVendor();
  const { tab: tabParam } = await searchParams;
  const tab = TABS.find((t) => t.key === tabParam) ?? TABS[0];

  const supabase = await createClient();
  let q = supabase
    .from("order_items")
    .select("*, orders(order_number, created_at, delivery_name, delivery_phone, delivery_address, delivery_district, delivery_note)")
    .eq("store_id", store.id)
    .order("updated_at", { ascending: false })
    .limit(200);
  if (tab.statuses.length) q = q.in("status", [...tab.statuses]);
  const { data } = await q;
  const rows = (data ?? []) as Row[];

  const groups = new Map<string, { order: NonNullable<Row["orders"]>; items: Row[] }>();
  for (const r of rows) {
    if (!r.orders) continue;
    if (!groups.has(r.order_id)) groups.set(r.order_id, { order: r.orders, items: [] });
    groups.get(r.order_id)!.items.push(r);
  }

  return (
    <>
      <nav aria-label="Filter orders" className="mb-6 flex gap-1 overflow-x-auto border-b border-line-strong">
        {TABS.map((t) => (
          <Link key={t.key} href={`/vendor/orders?tab=${t.key}`} aria-current={t.key === tab.key ? "page" : undefined}
            className={cn("shrink-0 border-b-2 px-3 py-2 text-sm", t.key === tab.key ? "border-ink font-medium" : "border-transparent text-ink-soft hover:text-ink")}>
            {t.label}
          </Link>
        ))}
      </nav>

      {groups.size === 0 ? (
        <EmptyState icon={ShoppingCart} title={tab.key === "open" ? "Nothing to handle right now" : "No orders here"}
          description="New orders appear here. Confirm them, ship them, then mark them delivered when the customer pays." />
      ) : (
        <ul className="space-y-4">
          {[...groups.entries()].map(([orderId, g]) => {
            const total = g.items.reduce((s, i) => s + Number(i.subtotal), 0);
            return (
              <li key={orderId} className="rounded-md border border-line-strong">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4">
                  <div>
                    <p className="font-heading text-xl">{g.order.order_number}</p>
                    <p className="text-sm text-ink-soft">
                      {new Date(g.order.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      {" "}&middot; Cash on delivery &middot; <span className="tabular-nums">{formatBDT(total)}</span>
                    </p>
                  </div>
                  <div className="text-sm sm:text-right">
                    <p className="font-medium">{g.order.delivery_name}</p>
                    <p className="flex items-center gap-1 sm:justify-end">
                      <Phone className="size-3.5" aria-hidden />
                      <a href={`tel:${g.order.delivery_phone}`} className="underline">{g.order.delivery_phone}</a>
                    </p>
                    <p className="flex items-start gap-1 text-ink-soft sm:justify-end">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      {g.order.delivery_address}, {g.order.delivery_district}
                    </p>
                    {g.order.delivery_note && <p className="mt-1 text-ink-soft">Note: {g.order.delivery_note}</p>}
                  </div>
                </div>
                <ul className="divide-y divide-line">
                  {g.items.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div>
                        <p className="font-medium">{i.product_name}</p>
                        <p className="text-sm text-ink-soft tabular-nums">
                          {i.quantity} x {formatPricePerUnit(Number(i.unit_price), i.unit)} = {formatBDT(Number(i.subtotal))}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge status={i.status} />
                        <ItemStatusControl itemId={i.id} status={i.status} productName={i.product_name} />
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function VendorOrdersPage(props: PageProps<"/vendor/orders">) {
  return (
    <>
      <PageTitle title="Orders" description="Only the items from your store are shown. Each vendor ships their own items." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <VendorOrders searchParams={props.searchParams as Promise<{ tab?: string }>} />
      </Suspense>
    </>
  );
}
