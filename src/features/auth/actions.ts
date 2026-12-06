"use server";

import { redirect } from "next/navigation";
import type { AuthError, User } from "@supabase/supabase-js";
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

const EXISTS = "An account with this email already exists. Try logging in.";

/** Supabase's sign-up errors in plain words. */
function signUpProblem(error: AuthError): string {
  if (/already registered|already exists/i.test(error.message)) return EXISTS;
  if (error.status === 429 || /rate limit/i.test(error.message)) {
    return "Too many sign-ups were sent in the last hour, so we couldn't send your confirmation email. Please try again in an hour.";
  }
  if (/email/i.test(error.message)) {
    return "We couldn't send the confirmation email to this address. Please check it, or try again later.";
  }
  console.error("sign-up failed:", error.status, error.message);
  return "Something went wrong and your account was not created. Please try again.";
}

/** With email confirmation on, Supabase answers a repeat sign-up with a stand-in user that has no identities. */
const alreadyExists = (user: User | null) => Boolean(user && user.identities?.length === 0);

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

  if (error) return { ok: false, error: signUpProblem(error), values: formValues(formData) };
  if (alreadyExists(data.user)) return { ok: false, error: EXISTS, values: formValues(formData) };

  if (!data.session) {
    return {
      ok: true,
      message: `Your account is created. We sent a confirmation link to ${email}: open it to finish.`,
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

  if (error) return { ok: false, error: signUpProblem(error), values: formValues(formData) };
  if (alreadyExists(data.user)) return { ok: false, error: EXISTS, values: formValues(formData) };
  if (!data.session) {
    return {
      ok: true,
      message: `Your seller account is created. We sent a confirmation link to ${email}: open it, then add your logo and send your store for review.`,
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
  const then = formData?.get("then");
  redirect(then === "vendor-signup" ? "/signup?role=vendor" : then === "signup" ? "/signup" : then === "login" ? "/login" : "/");
}
