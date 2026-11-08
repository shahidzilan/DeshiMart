"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertUser } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";
import { checkoutSchema } from "@/lib/validation";
import { getPaymentProvider } from "@/lib/payments";
import type { OrderStatus } from "@/types/db";

export async function placeOrderAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  let orderId: string;
  try {
    await assertUser();
    const parsed = checkoutSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return invalid(parsed.error);
    const d = parsed.data;

    const payment = getPaymentProvider(String(formData.get("payment_method") ?? "cod"));
    const supabase = await createClient();
    // Atomic in the database: stock check + order + items + stock decrement + cart clear.
    const { data, error } = await supabase.rpc("place_order", {
      p_name: d.name,
      p_phone: d.phone,
      p_address: d.address,
      p_district: d.district,
      p_note: d.note,
    });
    if (error) throw error;
    orderId = data as string;
    const next = await payment.afterOrderPlaced(orderId);
    revalidatePath("/orders");
    revalidatePath("/cart");
    if (next.redirectTo) redirect(next.redirectTo);
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // let redirect() through
    return failure(e);
  }
  redirect(`/orders/${orderId}?placed=1`);
}

export async function cancelMyOrderAction(orderId: string): Promise<ActionResult> {
  try {
    await assertUser();
    const supabase = await createClient();
    const { error } = await supabase.rpc("cancel_my_order", { p_order: z.uuid().parse(orderId) });
    if (error) throw error;
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/orders");
    return { ok: true, message: "Your order was cancelled." };
  } catch (e) {
    return failure(e);
  }
}

const statusSchema = z.enum(["confirmed", "shipped", "delivered", "cancelled"]);

/** Vendors (and admins) move an order item forward. Ownership is checked in the database function. */
export async function setOrderItemStatusAction(itemId: string, status: OrderStatus): Promise<ActionResult> {
  try {
    await assertUser();
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_order_item_status", {
      p_item: z.uuid().parse(itemId),
      p_status: statusSchema.parse(status),
    });
    if (error) throw error;
    revalidatePath("/vendor/orders");
    revalidatePath("/vendor");
    revalidatePath("/admin/orders");
    return { ok: true, message: `Marked as ${status}.` };
  } catch (e) {
    return failure(e);
  }
}
