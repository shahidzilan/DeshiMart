import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { AlertTriangle, ImageIcon, Plus, ShoppingCart } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import { LOW_STOCK_THRESHOLD } from "@/config/constants";
import type { OrderItem, Product } from "@/types/db";

export const metadata: Metadata = { title: "Vendor dashboard" };

async function Dashboard() {
  const { store } = await requireApprovedVendor();
  const supabase = await createClient();

  const [{ data: items }, { data: products }] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, order_id, product_name, quantity, subtotal, status, updated_at, orders(order_number, created_at)")
      .eq("store_id", store.id)
      .order("updated_at", { ascending: false })
      .limit(500),
    supabase
      .from("products")
      .select("id, name, slug, stock, status, is_active, is_hidden_by_admin, images")
      .eq("store_id", store.id)
      .order("stock"),
  ]);

  type Item = Pick<OrderItem, "id" | "order_id" | "product_name" | "quantity" | "subtotal" | "status" | "updated_at"> & {
    orders: { order_number: string; created_at: string } | null;
  };
  const rows = (items ?? []) as unknown as Item[];
  const prods = (products ?? []) as Pick<Product, "id" | "name" | "slug" | "stock" | "status" | "is_active" | "is_hidden_by_admin" | "images">[];

  const delivered = rows.filter((r) => r.status === "delivered");
  const revenue = delivered.reduce((s, r) => s + Number(r.subtotal), 0);
  const toHandle = rows.filter((r) => r.status === "pending" || r.status === "confirmed").length;
  const live = prods.filter((p) => p.status === "approved" && p.is_active && !p.is_hidden_by_admin).length;
  const lowStock = prods.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).slice(0, 6);
  const recent = rows.slice(0, 8);

  return (
    <>
      <PageTitle
        title={store.name}
        description="Your sales, open orders and stock at a glance."
        actions={
          <Button asChild>
            <Link href="/vendor/products/new">
              <Plus aria-hidden /> Add product
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Orders to handle" value={toHandle} hint="Pending or confirmed" href="/vendor/orders" emphasis={toHandle > 0} />
        <StatCard label="Delivered sales" value={formatBDT(revenue)} hint={`${delivered.length} items delivered`} />
        <StatCard label="Live products" value={live} hint={`${prods.length} total`} href="/vendor/products" />
        <StatCard label="Low stock" value={lowStock.length} hint={`${LOW_STOCK_THRESHOLD} or fewer left`} />
      </div>

      <div className="mt-10 grid gap-10 xl:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-4 text-2xl">Recent orders</h2>
          {recent.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="No orders yet"
              description="When customers order your products, they will show up here for you to confirm and ship."
              action={<Button asChild variant="outline"><Link href={`/store/${store.slug}`}>View your public store</Link></Button>} />
          ) : (
            <ul className="divide-y divide-line rounded-md border border-line-strong">
              {recent.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.product_name} <span className="text-ink-soft">x {r.quantity}</span></p>
                    <p className="text-sm text-ink-soft">
                      {r.orders?.order_number} &middot;{" "}
                      {r.orders && new Date(r.orders.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">{formatBDT(Number(r.subtotal))}</span>
                    <StatusBadge status={r.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-2xl">
            <AlertTriangle className="size-5" aria-hidden /> Low stock
          </h2>
          {lowStock.length === 0 ? (
            <p className="rounded-md border border-line-strong p-4 text-ink-soft">Every product has more than {LOW_STOCK_THRESHOLD} in stock.</p>
          ) : (
            <ul className="divide-y divide-line rounded-md border border-line-strong">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="relative size-10 shrink-0 overflow-hidden rounded-sm border border-line-strong">
                    {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" /> :
                      <ImageIcon className="m-auto mt-3 size-4 text-ink/30" aria-hidden />}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="text-sm font-medium tabular-nums">{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</span>
                  <Button asChild variant="link" size="sm">
                    <Link href={`/vendor/products/${p.id}/edit`}>Restock</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function VendorDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-hidden>
      <Skeleton className="h-10 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
