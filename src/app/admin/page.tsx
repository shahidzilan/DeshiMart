import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Store } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import { LogList } from "@/features/admin/log-list";
import { StoreReviewButtons } from "@/features/admin/moderation-buttons";
import type { AdminLog, Store as StoreRow } from "@/types/db";

export const metadata: Metadata = { title: "Admin" };

async function Overview() {
  await requireRole("admin", "/admin");
  const supabase = await createClient();
  const head = { count: "exact", head: true } as const;

  const [pending, stores, products, pendingProducts, orders, users, openOrders, delivered, pendingList, logs] = await Promise.all([
    supabase.from("stores").select("id", head).eq("status", "pending"),
    supabase.from("stores").select("id", head),
    supabase.from("products").select("id", head),
    supabase.from("products").select("id", head).eq("status", "pending"),
    supabase.from("orders").select("id", head),
    supabase.from("profiles").select("id", head),
    supabase.from("orders").select("id", head).in("status", ["pending", "confirmed", "shipped"]),
    supabase.from("orders").select("total_amount").eq("status", "delivered").limit(5000),
    supabase.from("stores").select("id, name, district, owner_name, created_at, resubmitted_at").eq("status", "pending").order("created_at").limit(6),
    supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(10),
  ]);

  const gmv = (delivered.data ?? []).reduce((s, o) => s + Number(o.total_amount), 0);
  const logRows = (logs.data ?? []) as AdminLog[];
  const adminIds = [...new Set(logRows.map((l) => l.admin_id).filter(Boolean))] as string[];
  const { data: admins } = adminIds.length
    ? await supabase.from("profiles").select("id, full_name").in("id", adminIds)
    : { data: [] as { id: string; full_name: string }[] };
  const adminNames = Object.fromEntries((admins ?? []).map((a) => [a.id, a.full_name]));
  const pendingStores = (pendingList.data ?? []) as Pick<StoreRow, "id" | "name" | "district" | "owner_name" | "created_at" | "resubmitted_at">[];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Pending stores" value={pending.count ?? 0} hint="Review applications" href="/admin/stores?tab=pending" emphasis={(pending.count ?? 0) > 0} />
        <StatCard label="Total stores" value={stores.count ?? 0} href="/admin/stores?tab=approved" hint="All statuses" />
        <StatCard label="Products" value={products.count ?? 0} hint={`${pendingProducts.count ?? 0} pending approval`} href="/admin/products" />
        <StatCard label="Orders" value={orders.count ?? 0} hint={`${openOrders.count ?? 0} in progress`} href="/admin/orders" />
        <StatCard label="Users" value={users.count ?? 0} href="/admin/users" hint="Customers, vendors, admins" />
        <StatCard label="Delivered sales" value={formatBDT(gmv)} hint="Cash collected by vendors" />
      </div>

      <div className="mt-12 grid gap-10 xl:grid-cols-2">
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-2xl">Waiting for review</h2>
            <Link href="/admin/stores?tab=pending" className="text-sm font-medium hover:underline">All pending</Link>
          </div>
          {pendingStores.length === 0 ? (
            <EmptyState icon={Store} title="All caught up" description="No store applications are waiting. New ones will appear here first." />
          ) : (
            <ul className="divide-y divide-line rounded-md border border-ink">
              {pendingStores.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <span className="min-w-0">
                    <Link href={`/admin/stores/${s.id}`} className="block font-medium hover:underline">{s.name}</Link>
                    <span className="block text-sm text-ink-soft">
                      {s.owner_name} &middot; {s.district} &middot; {s.resubmitted_at ? "resubmitted" : "applied"}{" "}
                      {new Date(s.resubmitted_at ?? s.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline"><Link href={`/admin/stores/${s.id}`}>View application</Link></Button>
                    <StoreReviewButtons storeId={s.id} status="pending" name={s.name} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-2xl">Recent activity</h2>
            <Link href="/admin/logs" className="text-sm font-medium hover:underline">Full audit log</Link>
          </div>
          <LogList logs={logRows} adminNames={adminNames} />
        </section>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <>
      <PageTitle title="Overview" description="Everything that needs your attention, at a glance." />
      <Suspense fallback={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-32" />)}</div>}>
        <Overview />
      </Suspense>
    </>
  );
}
