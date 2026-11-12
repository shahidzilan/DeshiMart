"use server";

import { redirect } from "next/navigation";
import type { AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { formValues, invalid, type ActionResult } from "@/lib/actions";
import { forgotPasswordSchema, resetWithCodeSchema, setPasswordSchema } from "@/lib/validation";

function friendly(error: AuthError): string {
  if (error.status === 429 || /rate limit|too many|security purposes/i.test(error.message)) {
    return "Too many tries. Please wait a minute, then try again.";
  }
  if (/different from the old/i.test(error.message)) return "Choose a password you have not used here before.";
  if (/weak|pwned|leaked/i.test(error.message)) return "That password is too easy to guess. Please choose another.";
  return "Something went wrong. Please try again.";
}

/**
 * Step 1: email a reset code (and link). We always answer the same way, so this page can't be
 * used to find out who has an account.
 */
export async function requestPasswordResetAction(
  _prev: ActionResult<{ email: string }>,
  formData: FormData
): Promise<ActionResult<{ email: string }>> {
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);
  const { email } = parsed.data;

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/confirm?next=/reset-password`,
  });
  if (error && (error.status === 429 || /rate limit|security purposes/i.test(error.message))) {
    return { ok: false, error: friendly(error), values: formValues(formData) };
  }
  return { ok: true, data: { email } };
}

/** Step 2: check the code, then set the new password. The person ends up signed in. */
export async function resetPasswordWithCodeAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = resetWithCodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error, formData);
  const { email, code, password } = parsed.data;

  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
  if (verifyError) {
    if (verifyError.status === 429) return { ok: false, error: friendly(verifyError), values: formValues(formData) };
    return {
      ok: false,
      error: "Your password has not been changed.",
      fieldErrors: { code: "That code is wrong or has expired. Check the email, or send a new code." },
      values: formValues(formData),
    };
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: friendly(error), values: formValues(formData) };

  // Signed in now: /login forwards each person to their own area (shop, seller or admin).
  redirect("/login");
}

/** From the email link, or for anyone signed in who wants a new password. */
export async function setNewPasswordAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = setPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(parsed.error);

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "This reset link has expired. Please ask for a new code." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: friendly(error) };
  redirect("/login");
}
