import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { TabLinks } from "@/components/tab-links";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import { RANGES, rangeFor, summarize, type SaleItem } from "@/features/reports/summary";
import { TopTable } from "@/features/reports/top-table";

export const metadata: Metadata = { title: "Sales report" };

type SP = { range?: string };

async function Report({ searchParams }: { searchParams: Promise<SP> }) {
  const { store } = await requireApprovedVendor();
  const { range, since } = rangeFor((await searchParams).range);
  const supabase = await createClient();
  // RLS shows a seller only their own order items; the store filter keeps the intent explicit
  let items = supabase.from("order_items").select("order_id, product_name, quantity, subtotal, status, orders!inner(created_at)").eq("store_id", store.id).limit(10000);
  if (since) items = items.gte("orders.created_at", since);
  const { data } = await items;
  const s = summarize((data ?? []) as unknown as SaleItem[]);

  return (
    <>
      <TabLinks active={range.key} tabs={RANGES.map((r) => ({ key: r.key, label: r.label, href: `/vendor/sales?range=${r.key}` }))} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Sales" value={formatBDT(s.sales)} hint={`${s.items} items, cancelled ones not counted`} emphasis />
        <StatCard label="Received (delivered)" value={formatBDT(s.delivered)} hint="Cash collected on delivery" />
        <StatCard label="Still to deliver" value={formatBDT(s.open)} hint="Pending, confirmed or shipped" href="/vendor/orders" />
        <StatCard label="Orders" value={s.orders} hint={`Average ${formatBDT(Math.round(s.average))} per order`} href="/vendor/orders" />
        <StatCard label="Cancelled" value={formatBDT(s.cancelled)} hint="Not counted in sales" />
      </div>
      <div className="mt-10 max-w-2xl">
        <TopTable title="Best-selling products" rows={s.topProducts} nameLabel="Product" />
      </div>
    </>
  );
}

export default function VendorSalesPage(props: PageProps<"/vendor/sales">) {
  return (
    <>
      <PageTitle title="Sales report" description="What your store has sold. Customers pay on delivery, so only delivered items are money received." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Report searchParams={props.searchParams as Promise<SP>} />
      </Suspense>
    </>
  );
}
