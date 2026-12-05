"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { homeFor } from "@/lib/supabase/proxy";
import { formValues, invalid, type ActionResult } from "@/lib/actions";
import { signInSchema, signUpSchema, storeFormInput, vendorSignUpSchema } from "@/lib/validation";
import type { StoreStatus, UserRole } from "@/types/db";

function safeNext(next: string | undefined | null): string | null {
  // Only allow same-site relative paths.
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export async function signUpAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  // This form is for customers only; sellers sign up through vendorSignUpAction.
  const parsed = signUpSchema.safeParse({ ...Object.fromEntries(formData), role: "customer" });
  if (!parsed.success) return invalid(parsed.error, formData);
  const { email, password, full_name, phone, role } = parsed.data;

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, phone, role },
      emailRedirectTo: `${siteUrl}/auth/confirm?next=${encodeURIComponent(safeNext(formData.get("next") as string | null) ?? "/shop")}`,
    },
  });

  if (error) {
    if (/already registered|already exists/i.test(error.message)) {
      return { ok: false, error: "An account with this email already exists. Try logging in." };
    }
    return { ok: false, error: error.message };
  }

  if (!data.session) {
    return {
      ok: true,
      message: `We sent a confirmation link to ${email}. Open it to finish creating your account.`,
    };
  }

  redirect(safeNext(formData.get("next") as string | null) ?? "/shop");
}

/**
 * Seller sign-up: the account plus the business details in one form. The details are kept on
 * the account as a draft; the next step (/vendor/apply) shows them again with logo and proof
 * uploads, which need a signed-in account. The draft is checked again when the store is saved.
 */
export async function vendorSignUpAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = vendorSignUpSchema.safeParse(storeFormInput(formData));
  if (!parsed.success) return invalid(parsed.error, formData);
  const { email, password, full_name, phone, ...business } = parsed.data;

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name, phone, role: "vendor", store_draft: business },
      emailRedirectTo: `${siteUrl}/auth/confirm?next=/vendor/apply`,
    },
  });

  if (error) {
    const values = formValues(formData);
    if (/already registered|already exists/i.test(error.message)) {
      return { ok: false, error: "An account with this email already exists. Try logging in.", values };
    }
    return { ok: false, error: error.message, values };
  }
  if (!data.session) {
    return {
      ok: true,
      message: `We sent a confirmation link to ${email}. Open it, then add your logo and send your application.`,
    };
  }
  redirect("/vendor/apply");
}

export async function signInAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    if (error && /not confirmed/i.test(error.message)) {
      return { ok: false, error: "Please confirm your email first. Check your inbox for the link." };
    }
    return { ok: false, error: "Wrong email or password." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile?.is_suspended) redirect("/suspended");

  const role = (profile?.role ?? "customer") as UserRole;
  let storeStatus: StoreStatus | null = null;
  if (role === "vendor") {
    const { data: store } = await supabase.from("stores").select("status").eq("owner_id", data.user.id).maybeSingle();
    storeStatus = (store?.status as StoreStatus | undefined) ?? null;
  }

  const next = safeNext(parsed.data.next);
  // Customers go back where they were; vendors and admins go to their area.
  redirect(role === "customer" && next ? next : homeFor(role, storeStatus));
}

export async function signOutAction(formData?: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  // A fixed choice, not a URL from the form, so this can't be used to send people elsewhere.
  redirect(formData?.get("then") === "vendor-signup" ? "/signup?role=vendor" : "/");
}
