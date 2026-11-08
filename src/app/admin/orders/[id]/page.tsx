import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderTimeline } from "@/components/order-timeline";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatPricePerUnit } from "@/lib/format";
import { ItemStatusControl } from "@/features/orders/item-status-control";
import type { Order, OrderItem } from "@/types/db";

export const metadata: Metadata = { title: "Order" };

async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("admin", `/admin/orders/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("orders").select("*, order_items(*, stores(id, name))").eq("id", id).maybeSingle();
  if (!data) notFound();
  const order = data as Order & { order_items: (OrderItem & { stores: { id: string; name: string } | null })[] };

  return (
    <>
      <Button asChild variant="link" className="mb-6"><Link href="/admin/orders"><ArrowLeft aria-hidden /> All orders</Link></Button>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl">{order.order_number}</h1>
          <p className="text-ink-soft">
            {new Date(order.created_at).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            {" "}&middot; Cash on delivery &middot; <span className="tabular-nums">{formatBDT(Number(order.total_amount))}</span>
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="grid gap-10 xl:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="mb-4 text-2xl">Items by store</h2>
          <ul className="divide-y divide-line rounded-md border border-line-strong">
            {order.order_items.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium">{i.product_name}</p>
                  <p className="text-sm text-ink-soft">
                    {i.stores ? <Link href={`/admin/stores/${i.stores.id}`} className="hover:underline">{i.stores.name}</Link> : "Deleted store"}
                    {" "}&middot; {i.quantity} x {formatPricePerUnit(Number(i.unit_price), i.unit)} = {formatBDT(Number(i.subtotal))}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={i.status} />
                  <ItemStatusControl itemId={i.id} status={i.status} productName={i.product_name} />
                </div>
              </li>
            ))}
          </ul>
          <h2 className="mt-10 mb-2 text-2xl">Delivery</h2>
          <p>{order.delivery_name} &middot; <a className="underline" href={`tel:${order.delivery_phone}`}>{order.delivery_phone}</a></p>
          <p className="text-ink-soft">{order.delivery_address}, {order.delivery_district}</p>
          {order.delivery_note && <p className="text-ink-soft">Note: {order.delivery_note}</p>}
        </section>
        <aside>
          <h2 className="mb-4 text-2xl">Timeline</h2>
          <OrderTimeline status={order.status} timestamps={{
            pending: order.created_at,
            confirmed: order.confirmed_at ?? undefined,
            shipped: order.shipped_at ?? undefined,
            delivered: order.delivered_at ?? undefined,
          }} />
        </aside>
      </div>
    </>
  );
}

export default function AdminOrderPage(props: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[480px] w-full" />}>
      <AdminOrder params={props.params} />
    </Suspense>
  );
}
