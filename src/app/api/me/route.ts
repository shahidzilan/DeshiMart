import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";

// Which account this browser is logged in to right now. Tabs ask on focus (see components/tab-sync.tsx).
export async function GET() {
  let userId: string | null = null;
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    userId = (data?.claims?.sub as string | undefined) ?? null;
  }
  return NextResponse.json({ userId }, { headers: { "Cache-Control": "no-store" } });
}
