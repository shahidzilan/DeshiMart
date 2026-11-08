"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertRole } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";
import { reasonSchema } from "@/lib/validation";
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
