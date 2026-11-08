import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShoppingCart } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { TabLinks } from "@/components/tab-links";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT } from "@/lib/format";
import type { Order, OrderStatus } from "@/types/db";

export const metadata: Metadata = { title: "Orders" };

const TABS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

async function OrdersTable({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireRole("admin", "/admin/orders");
  const { status } = await searchParams;
  const tab = TABS.find((t) => t.key === status)?.key ?? "all";
  const supabase = await createClient();
  let q = supabase
    .from("orders")
    .select("id, order_number, total_amount, status, created_at, delivery_name, delivery_district, order_items(count)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (tab !== "all") q = q.eq("status", tab);
  const { data } = await q;
  const orders = (data ?? []) as (Pick<Order, "id" | "order_number" | "total_amount" | "status" | "created_at" | "delivery_name" | "delivery_district"> & {
    order_items: { count: number }[];
  })[];

  return (
    <>
      <TabLinks active={tab} tabs={TABS.map((t) => ({ ...t, href: `/admin/orders?status=${t.key}` }))} />
      {orders.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders here" description="Orders appear as soon as customers check out." />
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead className="hidden sm:table-cell">Customer</TableHead>
                <TableHead className="hidden md:table-cell">Placed</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.order_number}</Link>
                    <span className="block text-xs text-ink-soft">{o.order_items[0]?.count ?? 0} items</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{o.delivery_name}<span className="block text-xs text-ink-soft">{o.delivery_district}</span></TableCell>
                  <TableCell className="hidden text-ink-soft md:table-cell">
                    {new Date(o.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatBDT(Number(o.total_amount))}</TableCell>
                  <TableCell className="text-right"><StatusBadge status={o.status} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

export default function AdminOrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <>
      <PageTitle title="Orders" description="Every order on the marketplace. Vendors update their own items; you can step in from the order page." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <OrdersTable searchParams={props.searchParams as Promise<{ status?: string }>} />
      </Suspense>
    </>
  );
}
