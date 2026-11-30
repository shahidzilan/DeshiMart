import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CircleCheck, ImageIcon, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderTimeline } from "@/components/order-timeline";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatBDT, formatPricePerUnit } from "@/lib/format";
import { CancelOrderButton } from "@/features/orders/cancel-order-button";
import type { Order, OrderItem } from "@/types/db";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const [{ id }, { placed }] = await Promise.all([params, searchParams]);
  const session = await requireUser(`/orders/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*, stores(name, slug))")
    .eq("id", id)
    .eq("customer_id", session.userId)
    .maybeSingle();
  if (!data) notFound();
  const order = data as Order & { order_items: (OrderItem & { stores: { name: string; slug: string } | null })[] };
  const canCancel = order.order_items.every((i) => i.status === "pending");

  return (
    <>
      {placed && (
        <div role="status" className="mb-10 rounded-md bg-forest p-6 text-paper surface-ink">
          <CircleCheck className="mb-3 size-7" aria-hidden />
          <h2 className="text-3xl">Thank you, your order is placed.</h2>
          <p className="mt-2 text-paper/85">
            Order {order.order_number}. Each vendor will confirm their items and call you before delivery. Keep{" "}
            {formatBDT(Number(order.total_amount))} ready in cash.
          </p>
        </div>
      )}

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-soft">
            Placed {new Date(order.created_at).toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
          </p>
          <h1 className="text-4xl md:text-5xl">{order.order_number}</h1>
        </div>
        {canCancel && order.status !== "cancelled" && <CancelOrderButton orderId={order.id} />}
      </div>

      <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <section>
            <h2 className="mb-4 text-2xl">Items</h2>
            <ul className="divide-y divide-line rounded-md border border-line-strong">
              {order.order_items.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-4 p-4">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-sm border border-line-strong">
                    {i.product_image ? <Image src={i.product_image} alt="" fill sizes="64px" className="object-cover" /> :
                      <ImageIcon className="m-auto mt-6 size-4 text-ink/30" aria-hidden />}
                  </span>
                  <div className="min-w-0 flex-1">
                    {i.product_slug ? (
                      <Link href={`/product/${i.product_slug}`} className="font-medium hover:underline">{i.product_name}</Link>
                    ) : (
                      <p className="font-medium">{i.product_name}</p>
                    )}
                    <p className="text-sm text-ink-soft">
                      {i.quantity} x {formatPricePerUnit(Number(i.unit_price), i.unit)}
                      {i.stores && <> &middot; <Link href={`/store/${i.stores.slug}`} className="hover:underline">{i.stores.name}</Link></>}
                    </p>
                    {i.status === "delivered" && i.product_slug && (
                      <Link href={`/product/${i.product_slug}#reviews`} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-forest hover:underline">
                        <Star className="size-4" aria-hidden /> Rate this product
                      </Link>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums">{formatBDT(Number(i.subtotal))}</span>
                    <StatusBadge status={i.status} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between px-1">
              <span>Total, cash on delivery</span>
              <span className="font-heading text-2xl tabular-nums">{formatBDT(Number(order.total_amount))}</span>
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-2xl">Delivery to</h2>
            <p>{order.delivery_name} &middot; {order.delivery_phone}</p>
            <p className="text-ink-soft">{order.delivery_address}, {order.delivery_district}</p>
            {order.delivery_note && <p className="mt-1 text-ink-soft">Note: {order.delivery_note}</p>}
          </section>
        </div>

        <aside>
          <h2 className="mb-4 text-2xl">Status</h2>
          <OrderTimeline
            status={order.status}
            timestamps={{
              pending: order.created_at,
              confirmed: order.confirmed_at ?? undefined,
              shipped: order.shipped_at ?? undefined,
              delivered: order.delivered_at ?? undefined,
            }}
          />
          {order.order_items.length > 1 && order.status !== "cancelled" && (
            <p className="mt-6 text-sm text-ink-soft">
              The overall status moves forward when every vendor has updated their items. Each item shows its own status.
            </p>
          )}
          <Button asChild variant="outline" className="mt-8 w-full"><Link href="/orders">All orders</Link></Button>
        </aside>
      </div>
    </>
  );
}

export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return (
    <div className="wrap py-12">
      <Suspense fallback={<Skeleton className="h-[560px] w-full" />}>
        <OrderDetail params={props.params} searchParams={props.searchParams as Promise<{ placed?: string }>} />
      </Suspense>
    </div>
  );
}
