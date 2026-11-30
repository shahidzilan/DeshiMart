"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertApprovedVendor } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";
import { productSchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";
import { isOwnPublicUrl } from "@/lib/storage-urls";

export async function saveProductAction(
  productId: string | null,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    const { session, store } = await assertApprovedVendor();
    const parsed = productSchema.safeParse({
      ...Object.fromEntries(formData),
      images: formData.getAll("images").filter(Boolean),
      is_active: formData.get("is_active") === "on",
    });
    if (!parsed.success) return invalid(parsed.error);
    const input = parsed.data;

    if (input.images.some((u) => !isOwnPublicUrl(u, "product-images", session.userId))) {
      return { ok: false, error: "One of the photos is invalid. Please upload it again." };
    }

    const supabase = await createClient();
    const { data: category } = await supabase.from("categories").select("id").eq("slug", input.category).single();
    if (!category) return { ok: false, error: "Unknown category." };

    const row = {
      category_id: category.id,
      name: input.name,
      description: input.description,
      price: input.price,
      unit: input.unit,
      stock: input.stock,
      min_quantity: input.min_quantity,
      origin_district: input.origin_district,
      harvest_date: input.category === "fresh_farm" ? input.harvest_date : null,
      gi_certificate: input.category === "gi_product" ? input.gi_certificate : null,
      images: input.images,
      is_active: input.is_active,
    };

    if (productId) {
      // RLS + trigger: only the owner can update; moderation fields are protected.
      const { data, error } = await supabase
        .from("products")
        .update(row)
        .eq("id", z.uuid().parse(productId))
        .eq("store_id", store.id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) return { ok: false, error: "Product not found." };
    } else {
      const { error } = await supabase
        .from("products")
        .insert({ ...row, store_id: store.id, slug: uniqueSlug(input.name) });
      if (error) throw error;
    }
    revalidatePath("/vendor/products");
  } catch (e) {
    return failure(e);
  }
  redirect("/vendor/products?saved=1");
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  try {
    const { store } = await assertApprovedVendor();
    const supabase = await createClient();
    const { error, count } = await supabase
      .from("products")
      .delete({ count: "exact" })
      .eq("id", z.uuid().parse(productId))
      .eq("store_id", store.id);
    if (error) throw error;
    if (!count) return { ok: false, error: "Product not found." };
    revalidatePath("/vendor/products");
    return { ok: true, message: "Product deleted." };
  } catch (e) {
    return failure(e);
  }
}

export async function setProductActiveAction(productId: string, active: boolean): Promise<ActionResult> {
  try {
    const { store } = await assertApprovedVendor();
    const supabase = await createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_active: active })
      .eq("id", z.uuid().parse(productId))
      .eq("store_id", store.id);
    if (error) throw error;
    revalidatePath("/vendor/products");
    return { ok: true, message: active ? "Product is now visible in your store." : "Product hidden from your store." };
  } catch (e) {
    return failure(e);
  }
}
