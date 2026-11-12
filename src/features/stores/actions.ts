"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertRole, getMyStore } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";
import { storeFormInput, storeSchema } from "@/lib/validation";
import { uniqueSlug } from "@/lib/slug";
import { isOwnPublicUrl } from "@/lib/storage-urls";

/** Create a store application, edit it, resubmit it after rejection, or edit an approved store. */
export async function saveStoreAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  let destination: string | null = null;
  try {
    const session = await assertRole("vendor");
    const raw = storeFormInput(formData);
    const parsed = storeSchema.safeParse({
      ...raw,
      logo_url: raw.logo_url ? raw.logo_url : null,
      document_url: raw.document_url || undefined,
    });
    if (!parsed.success) return invalid(parsed.error, formData);
    const input = parsed.data;

    if (input.logo_url && !isOwnPublicUrl(input.logo_url, "store-logos", session.userId)) {
      return { ok: false, error: "Logo upload is invalid. Please upload it again." };
    }
    if (input.document_url && !input.document_url.startsWith(`${session.userId}/`)) {
      return { ok: false, error: "Document upload is invalid. Please upload it again." };
    }

    const supabase = await createClient();
    const existing = await getMyStore();
    const fields = {
      name: input.name,
      owner_name: input.owner_name,
      phone: input.phone,
      district: input.district,
      address: input.address,
      description: input.description,
      business_type: input.business_type,
      categories: input.categories,
      years_active: input.years_active,
      trade_licence: input.trade_licence,
      social_url: input.social_url,
      logo_url: input.logo_url ?? null,
      document_url: input.document_url,
    };

    if (!existing) {
      const { error } = await supabase
        .from("stores")
        .insert({ ...fields, owner_id: session.userId, slug: uniqueSlug(input.name) });
      if (error) throw error;
      destination = "/vendor/pending";
    } else if (existing.status === "suspended") {
      return { ok: false, error: "Your store is suspended. Please contact the marketplace team." };
    } else {
      // Rejected stores go back to pending on resubmit (the DB trigger allows only this change).
      const status = existing.status === "rejected" ? "pending" : existing.status;
      const { error } = await supabase.from("stores").update({ ...fields, status }).eq("id", existing.id);
      if (error) throw error;
      if (existing.status !== "approved") destination = "/vendor/pending";
    }

    revalidatePath("/vendor", "layout");
    if (!destination) return { ok: true, message: "Store details saved." };
  } catch (e) {
    return failure(e);
  }
  redirect(destination);
}
