"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { assertUser } from "@/lib/auth/session";
import { failure, invalid, type ActionResult } from "@/lib/actions";

const reviewSchema = z.object({
  rating: z.coerce.number({ error: "Choose a star rating" }).int().min(1, { error: "Choose a star rating" }).max(5),
  comment: z.string().trim().max(1000, { error: "Keep the review under 1,000 characters" }).default(""),
});
const slugSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** Post or update the signed-in customer's review. The database only accepts it once the product was delivered to them. */
export async function saveReviewAction(productId: string, slug: string, _prev: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const session = await assertUser();
    const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return invalid(parsed.error, formData);
    const pid = z.uuid().parse(productId);
    const supabase = await createClient();
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("product_id", pid)
      .eq("customer_id", session.userId)
      .maybeSingle();
    const { error } = existing
      ? await supabase.from("reviews").update(parsed.data).eq("id", existing.id)
      : await supabase.from("reviews").insert({ ...parsed.data, product_id: pid, customer_id: session.userId });
    if (error?.code === "42501") return { ok: false, error: "You can review this product once it has been delivered to you." };
    if (error) throw error;
    revalidatePath(`/product/${slugSchema.parse(slug)}`);
    return { ok: true, message: existing ? "Your review is updated." : "Thank you, your review is posted." };
  } catch (e) {
    return failure(e);
  }
}

export async function deleteReviewAction(reviewId: string, slug: string): Promise<ActionResult> {
  try {
    const session = await assertUser();
    const supabase = await createClient();
    const { error, count } = await supabase
      .from("reviews")
      .delete({ count: "exact" })
      .eq("id", z.uuid().parse(reviewId))
      .eq("customer_id", session.userId);
    if (error) throw error;
    if (!count) return { ok: false, error: "Review not found." };
    revalidatePath(`/product/${slugSchema.parse(slug)}`);
    return { ok: true, message: "Your review is deleted." };
  } catch (e) {
    return failure(e);
  }
}
