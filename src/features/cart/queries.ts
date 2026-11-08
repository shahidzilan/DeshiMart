import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { CartLine } from "./types";
import type { ProductUnit } from "@/types/db";

type Row = {
  id: string;
  product_id: string;
  quantity: number;
  products: {
    name: string;
    slug: string;
    price: number;
    unit: ProductUnit;
    images: string[];
    stock: number;
    min_quantity: number;
    status: string;
    is_active: boolean;
    is_hidden_by_admin: boolean;
    store_id: string;
    stores: { name: string; slug: string; status: string } | null;
  } | null;
};

export async function getCartLines(userId: string): Promise<CartLine[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("cart_items")
    .select(
      "id, product_id, quantity, products(name, slug, price, unit, images, stock, min_quantity, status, is_active, is_hidden_by_admin, store_id, stores(name, slug, status))"
    )
    .eq("customer_id", userId)
    .order("created_at");

  return ((data ?? []) as unknown as Row[]).map((r) => {
    const p = r.products;
    const available = Boolean(
      p && p.status === "approved" && p.is_active && !p.is_hidden_by_admin && p.stores?.status === "approved"
    );
    return {
      id: r.id,
      productId: r.product_id,
      quantity: r.quantity,
      name: p?.name ?? "Unavailable product",
      slug: p?.slug ?? "",
      price: Number(p?.price ?? 0),
      unit: p?.unit ?? "piece",
      image: p?.images?.[0] ?? null,
      stock: p?.stock ?? 0,
      minQuantity: p?.min_quantity ?? 1,
      storeId: p?.store_id ?? "",
      storeName: p?.stores?.name ?? "",
      storeSlug: p?.stores?.slug ?? "",
      available,
    };
  });
}
