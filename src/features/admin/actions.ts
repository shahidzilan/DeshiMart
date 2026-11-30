"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertRole } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";
import { productSchema, reasonSchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";
import { isOwnPublicUrl } from "@/lib/storage-urls";

// Every admin action goes through a SECURITY DEFINER function that re-checks is_admin()
// and writes to admin_logs in the same transaction.

const storeActions = z.enum(["approve", "reject", "suspend", "restore"]);
const productActions = z.enum(["approve", "reject", "hide", "unhide", "delete"]);

export async function reviewStoreAction(storeId: string, action: string, reason?: string): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const act = storeActions.parse(action);
    if (act === "reject") {
      const r = reasonSchema.safeParse(reason);
      if (!r.success) return { ok: false, error: "Please write a reason so the vendor knows what to fix." };
    }
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_review_store", {
      p_store: z.uuid().parse(storeId),
      p_action: act,
      p_reason: reason?.trim() || null,
    });
    if (error) throw error;
    revalidatePath("/admin", "layout");
    const verb = { approve: "approved", reject: "rejected", suspend: "suspended", restore: "restored" }[act];
    return { ok: true, message: `Store ${verb}.` };
  } catch (e) {
    return failure(e);
  }
}

export async function moderateProductAction(productId: string, action: string, reason?: string): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const act = productActions.parse(action);
    if (act === "reject" && !reasonSchema.safeParse(reason).success) {
      return { ok: false, error: "Please write a reason for the vendor." };
    }
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_moderate_product", {
      p_product: z.uuid().parse(productId),
      p_action: act,
      p_reason: reason?.trim() || null,
    });
    if (error) throw error;
    revalidatePath("/admin", "layout");
    const verb = { approve: "approved", reject: "rejected", hide: "hidden", unhide: "visible again", delete: "removed" }[act];
    return { ok: true, message: `Product ${verb}.` };
  } catch (e) {
    return failure(e);
  }
}

/** Admin adds a product to any store (productId null) or edits any product. Same checks as the vendor's form. */
export async function adminSaveProductAction(
  productId: string | null,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const parsed = productSchema.safeParse({
      ...Object.fromEntries(formData),
      images: formData.getAll("images").filter(Boolean),
      is_active: formData.get("is_active") === "on",
    });
    if (!parsed.success) return invalid(parsed.error);
    const input = parsed.data;
    const storeId = productId ? null : z.uuid().safeParse(formData.get("store_id"));
    if (storeId && !storeId.success) return { ok: false, error: "Choose a store.", fieldErrors: { store_id: "Choose a store" } };

    // Photos may sit in the admin's folder (new uploads) or the vendor's (existing ones), but must be ours.
    if (input.images.some((u) => !isOwnPublicUrl(u, "product-images"))) {
      return { ok: false, error: "One of the photos is invalid. Please upload it again." };
    }

    const supabase = await createClient();
    const { data: category } = await supabase.from("categories").select("id").eq("slug", input.category).single();
    if (!category) return { ok: false, error: "Unknown category." };

    const { error } = await supabase.rpc("admin_save_product", {
      p_product: productId ? z.uuid().parse(productId) : null,
      p_store: storeId?.data ?? null,
      p_data: {
        category_id: category.id,
        name: input.name,
        slug: uniqueSlug(input.name),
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
      },
    });
    if (error) throw error;
    revalidatePath("/admin/products");
    revalidatePath("/shop");
  } catch (e) {
    return failure(e);
  }
  redirect("/admin/products?saved=1");
}

export async function setUserSuspendedAction(userId: string, suspended: boolean, note?: string): Promise<ActionResult> {
  try {
    const session = await assertRole("admin");
    if (userId === session.userId) return { ok: false, error: "You can't suspend your own account." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_set_user_suspended", {
      p_user: z.uuid().parse(userId),
      p_suspended: suspended,
      p_note: note?.trim() || null,
    });
    if (error) throw error;
    revalidatePath("/admin/users");
    return { ok: true, message: suspended ? "User suspended." : "User restored." };
  } catch (e) {
    return failure(e);
  }
}

export async function setProductApprovalSettingAction(enabled: boolean): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_set_setting", {
      p_key: "require_product_approval",
      p_value: enabled,
    });
    if (error) throw error;
    revalidatePath("/admin/settings");
    return { ok: true, message: enabled ? "New products now need your approval." : "Products from approved stores now go live immediately." };
  } catch (e) {
    return failure(e);
  }
}

const bannerSchema = z.object({
  title: z.string().trim().min(2, { error: "Write a title" }).max(80, { error: "Keep the title under 80 characters" }),
  body: z.string().trim().max(200, { error: "Keep the text under 200 characters" }).default(""),
  cta_label: z.string().trim().min(2, { error: "Write the button text" }).max(30, { error: "Keep the button text under 30 characters" }),
  cta_href: z
    .string()
    .trim()
    .regex(/^\/\S*$/, { error: "Use a page on this site, starting with /, for example /category/fresh-farm" })
    .max(200),
  image_url: z.string().trim().min(1, { error: "Upload a picture" }),
  tone: z.enum(["ink", "forest"]),
  sort_order: z.coerce.number().int().min(0).max(99).default(0),
});

/** Add (bannerId null) or edit a homepage banner. */
export async function saveBannerAction(bannerId: string | null, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const parsed = bannerSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return invalid(parsed.error, formData);
    const b = parsed.data;
    // new pictures come from the admin-only banner bucket; the three starting banners use library photos
    if (!isOwnPublicUrl(b.image_url, "category-banners") && !b.image_url.startsWith("https://upload.wikimedia.org/")) {
      return { ok: false, error: "The picture is invalid. Please upload it again.", fieldErrors: { image_url: "Upload the picture again" } };
    }
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_save_banner", {
      p_id: bannerId ? z.uuid().parse(bannerId) : null,
      p_data: { ...b, is_active: formData.get("is_active") === "on" },
    });
    if (error) throw error;
    revalidatePath("/admin/banners");
    revalidatePath("/");
    revalidatePath("/shop");
    return { ok: true, message: bannerId ? "Banner saved." : "Banner added." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteBannerAction(bannerId: string): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_delete_banner", { p_id: z.uuid().parse(bannerId) });
    if (error) throw error;
    revalidatePath("/admin/banners");
    revalidatePath("/");
    revalidatePath("/shop");
    return { ok: true, message: "Banner deleted." };
  } catch (e) {
    return failure(e);
  }
}

/** Remove a customer account that has no orders (the database refuses anything else). */
export async function removeUserAction(userId: string): Promise<ActionResult> {
  try {
    const session = await assertRole("admin");
    if (userId === session.userId) return { ok: false, error: "You can't remove your own account." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_remove_user", { p_user: z.uuid().parse(userId) });
    if (error?.code === "P0001") return { ok: false, error: error.message };
    if (error) throw error;
    revalidatePath("/admin/users");
    return { ok: true, message: "Account removed." };
  } catch (e) {
    return failure(e);
  }
}

const categorySchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required" }).max(60),
  description: z.string().trim().max(400),
  banner_image_url: z.string().trim().optional(),
});

export async function updateCategoryAction(categoryId: number, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    await assertRole("admin");
    const parsed = categorySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return invalid(parsed.error);
    const banner = parsed.data.banner_image_url || null;
    if (banner && !isOwnPublicUrl(banner, "category-banners")) {
      return { ok: false, error: "Banner upload is invalid. Please upload it again." };
    }
    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_update_category", {
      p_id: categoryId,
      p_name: parsed.data.name,
      p_description: parsed.data.description,
      p_banner: banner,
    });
    if (error) throw error;
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    return { ok: true, message: "Category saved." };
  } catch (e) {
    return failure(e);
  }
}
