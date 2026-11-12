import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { homeFor } from "@/lib/supabase/proxy";
import type { Profile, Store, UserRole } from "@/types/db";

export type Session = {
  userId: string;
  email: string | null;
  profile: Profile;
  /** Sign-up details kept on the account (user-editable, so always re-validate). */
  metadata: Record<string, unknown>;
};

/** Current user + profile, or null. Cached per request. */
export const getSession = cache(async (): Promise<Session | null> => {
  // Always per request: the auth client reads the clock, which must not happen while prerendering.
  await connection();
  if (!hasSupabaseEnv()) return null; // preview mode: nobody is logged in
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle<Profile>();
  if (!profile) return null;
  return { userId: data.user.id, email: data.user.email ?? null, profile, metadata: data.user.user_metadata ?? {} };
});

/** The signed-in vendor's store (any status), or null. */
export const getMyStore = cache(async (): Promise<Store | null> => {
  const session = await getSession();
  if (!session) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", session.userId)
    .maybeSingle<Store>();
  return data ?? null;
});

export async function requireUser(next?: string): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  if (session.profile.is_suspended) redirect("/suspended");
  return session;
}

export async function requireRole(role: UserRole, next?: string): Promise<Session> {
  const session = await requireUser(next);
  if (session.profile.role !== role) {
    const store = session.profile.role === "vendor" ? await getMyStore() : null;
    redirect(homeFor(session.profile.role, store?.status ?? null));
  }
  return session;
}

export async function requireApprovedVendor(): Promise<{ session: Session; store: Store }> {
  const session = await requireRole("vendor");
  const store = await getMyStore();
  if (!store) redirect("/vendor/apply");
  if (store.status !== "approved") redirect("/vendor/pending");
  return { session, store };
}

// ---- Variants for server actions: return an error instead of redirecting ----

export class AuthError extends Error {}

export async function assertUser(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new AuthError("Please log in first.");
  if (session.profile.is_suspended) throw new AuthError("Your account is suspended.");
  return session;
}

export async function assertRole(role: UserRole): Promise<Session> {
  const session = await assertUser();
  if (session.profile.role !== role) throw new AuthError("You don't have permission to do that.");
  return session;
}

export async function assertApprovedVendor(): Promise<{ session: Session; store: Store }> {
  const session = await assertRole("vendor");
  const store = await getMyStore();
  if (!store || store.status !== "approved") {
    throw new AuthError("Your store must be approved before you can do that.");
  }
  return { session, store };
}
