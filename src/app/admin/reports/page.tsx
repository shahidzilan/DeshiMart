import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { TabLinks } from "@/components/tab-links";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import { RANGES, rangeFor, summarize, type SaleItem } from "@/features/reports/summary";
import { TopTable } from "@/features/reports/top-table";

export const metadata: Metadata = { title: "Reports" };

type SP = { range?: string };

async function Report({ searchParams }: { searchParams: Promise<SP> }) {
  await requireRole("admin", "/admin/reports");
  const { range, since } = rangeFor((await searchParams).range);
  const supabase = await createClient();

  // shortcut: totals are added up here from at most 10,000 order items; move them into a database view once sales grow past that
  let items = supabase.from("order_items").select("order_id, product_name, quantity, subtotal, status, stores(name), orders!inner(created_at)").limit(10000);
  let newCustomers = supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer");
  if (since) {
    items = items.gte("orders.created_at", since);
    newCustomers = newCustomers.gte("created_at", since);
  }
  const [{ data }, { count: sellers }, { count: customers }, { count: products }] = await Promise.all([
    items,
    supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", "approved"),
    newCustomers,
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "approved").eq("is_active", true).eq("is_hidden_by_admin", false),
  ]);
  const rows = (data ?? []) as unknown as (SaleItem & { stores: { name: string } | null })[];
  const s = summarize(rows.map((r) => ({ ...r, seller: r.stores?.name })));

  return (
    <>
      <TabLinks active={range.key} tabs={RANGES.map((r) => ({ key: r.key, label: r.label, href: `/admin/reports?range=${r.key}` }))} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Sales" value={formatBDT(s.sales)} hint={`${s.items} items, cancelled ones not counted`} emphasis />
        <StatCard label="Received (delivered)" value={formatBDT(s.delivered)} hint="Cash collected on delivery" />
        <StatCard label="Still to deliver" value={formatBDT(s.open)} hint="Pending, confirmed or shipped" />
        <StatCard label="Orders" value={s.orders} hint={`Average ${formatBDT(Math.round(s.average))}`} href="/admin/orders" />
        <StatCard label="Active sellers" value={sellers ?? 0} hint="Approved stores" href="/admin/stores?tab=approved" />
        <StatCard label={since ? "New customers" : "Customers"} value={customers ?? 0} hint={`${products ?? 0} products on sale`} href="/admin/users?role=customer" />
      </div>
      {s.cancelled > 0 && <p className="mt-3 text-sm text-ink-soft">Cancelled items in this period: {formatBDT(s.cancelled)}.</p>}
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <TopTable title="Top sellers" rows={s.topSellers} nameLabel="Store" />
        <TopTable title="Top products" rows={s.topProducts} nameLabel="Product" />
      </div>
    </>
  );
}

export default function AdminReportsPage(props: PageProps<"/admin/reports">) {
  return (
    <>
      <PageTitle title="Reports" description="Sales and activity across the marketplace. Payment is cash on delivery, so only delivered items are money received." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Report searchParams={props.searchParams as Promise<SP>} />
      </Suspense>
    </>
  );
}
