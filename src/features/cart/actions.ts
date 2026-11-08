"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertUser, getSession } from "@/lib/auth/session";
import { failure, type ActionResult } from "@/lib/actions";
import { getCartLines } from "./queries";
import type { CartLine } from "./types";

const qtySchema = z.number().int().min(1).max(999);

export async function getCartAction(): Promise<{ loggedIn: boolean; lines: CartLine[] }> {
  const session = await getSession();
  if (!session) return { loggedIn: false, lines: [] };
  return { loggedIn: true, lines: await getCartLines(session.userId) };
}

export async function addToCartAction(productId: string, quantity: number): Promise<ActionResult<CartLine[]>> {
  try {
    const session = await assertUser();
    const qty = qtySchema.parse(quantity);
    const supabase = await createClient();

    // RLS only returns products that are publicly visible.
    const { data: product } = await supabase
      .from("products")
      .select("id, stock, min_quantity, name")
      .eq("id", z.uuid().parse(productId))
      .maybeSingle();
    if (!product) return { ok: false, error: "This product is no longer available." };

    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("customer_id", session.userId)
      .eq("product_id", product.id)
      .maybeSingle();

    const newQty = Math.max(product.min_quantity, (existing?.quantity ?? 0) + qty);
    if (newQty > product.stock) {
      return {
        ok: false,
        error:
          product.stock === 0
            ? `${product.name} is out of stock.`
            : `Only ${product.stock} available${existing ? ` (you already have ${existing.quantity} in your cart)` : ""}.`,
      };
    }

    const { error } = existing
      ? await supabase.from("cart_items").update({ quantity: newQty }).eq("id", existing.id)
      : await supabase.from("cart_items").insert({ customer_id: session.userId, product_id: product.id, quantity: newQty });
    if (error) throw error;

    revalidatePath("/cart");
    return { ok: true, data: await getCartLines(session.userId) };
  } catch (e) {
    return failure(e);
  }
}

export async function updateCartItemAction(itemId: string, quantity: number): Promise<ActionResult<CartLine[]>> {
  try {
    const session = await assertUser();
    const supabase = await createClient();
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: qtySchema.parse(quantity) })
      .eq("id", z.uuid().parse(itemId))
      .eq("customer_id", session.userId);
    if (error) throw error;
    revalidatePath("/cart");
    return { ok: true, data: await getCartLines(session.userId) };
  } catch (e) {
    return failure(e);
  }
}

export async function removeCartItemAction(itemId: string): Promise<ActionResult<CartLine[]>> {
  try {
    const session = await assertUser();
    const supabase = await createClient();
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", z.uuid().parse(itemId))
      .eq("customer_id", session.userId);
    if (error) throw error;
    revalidatePath("/cart");
    return { ok: true, data: await getCartLines(session.userId) };
  } catch (e) {
    return failure(e);
  }
}
