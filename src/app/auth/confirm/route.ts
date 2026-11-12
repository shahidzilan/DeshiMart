import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Handles links in Supabase emails: sign-up confirmation and password reset.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/shop";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/shop";

  const supabase = await createClient();
  let ok = false;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  // A failed password-reset link lands on /reset-password, which explains it expired and offers a new one.
  const failed = next === "/reset-password" ? "/reset-password" : "/login?error=confirm";
  return NextResponse.redirect(new URL(ok ? next : failed, origin));
}
