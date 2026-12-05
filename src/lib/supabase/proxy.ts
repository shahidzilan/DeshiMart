import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { StoreStatus, UserRole } from "@/types/db";
import { hasSupabaseEnv } from "./env";

type Access = {
  userId: string | null;
  role: UserRole | null;
  suspended: boolean;
  storeStatus: StoreStatus | null; // vendors only
};

const AUTH_PAGES = ["/login", "/signup"];
const CUSTOMER_PAGES = ["/checkout", "/orders", "/account"];

function startsWith(path: string, prefixes: string[]) {
  return prefixes.some((p) => path === p || path.startsWith(`${p}/`));
}

export function homeFor(role: UserRole | null, storeStatus: StoreStatus | null): string {
  if (role === "admin") return "/admin";
  if (role === "vendor") {
    if (!storeStatus) return "/vendor/apply";
    return storeStatus === "approved" ? "/vendor" : "/vendor/pending";
  }
  return "/shop";
}

/**
 * Refreshes the Supabase session cookie and applies role-based redirects.
 * This is the first gate only: every page, server action and RLS policy checks again.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!hasSupabaseEnv()) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
        },
      },
    }
  );

  // Must run before any redirect so refreshed cookies are carried along.
  const { data } = await supabase.auth.getClaims();
  const userId = (data?.claims?.sub as string | undefined) ?? null;

  const path = request.nextUrl.pathname;
  const needsAccess =
    startsWith(path, AUTH_PAGES) ||
    startsWith(path, CUSTOMER_PAGES) ||
    startsWith(path, ["/vendor", "/admin", "/suspended"]);

  if (!needsAccess) return response;

  const access: Access = { userId, role: null, suspended: false, storeStatus: null };
  if (userId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_suspended")
      .eq("id", userId)
      .maybeSingle();
    access.role = (profile?.role as UserRole | undefined) ?? "customer";
    access.suspended = Boolean(profile?.is_suspended);
    if (access.role === "vendor") {
      const { data: store } = await supabase
        .from("stores")
        .select("status")
        .eq("owner_id", userId)
        .maybeSingle();
      access.storeStatus = (store?.status as StoreStatus | undefined) ?? null;
    }
  }

  const redirectTo = decide(path, access, request);
  if (!redirectTo) return response;

  const url = request.nextUrl.clone();
  const [pathname, query] = redirectTo.split("?");
  url.pathname = pathname;
  url.search = query ? `?${query}` : "";
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

function decide(path: string, a: Access, request: NextRequest): string | null {
  const loggedIn = Boolean(a.userId);
  const next = encodeURIComponent(path + request.nextUrl.search);

  if (loggedIn && a.suspended) {
    return path === "/suspended" ? null : "/suspended";
  }
  if (path === "/suspended") return loggedIn ? homeFor(a.role, a.storeStatus) : "/login";

  // "/" is the store for everyone (admins and vendors reach their area from the account menu).
  // Login sends signed-in people to their own home. Sign-up decides in the page: Next.js prefetches
  // "/signup" without its ?role=vendor query, so a redirect here got cached for "Join as a vendor"
  // and sent a logged-in admin to /admin instead of the "log out and continue" notice.
  if (startsWith(path, AUTH_PAGES)) {
    return loggedIn && path === "/login" ? homeFor(a.role, a.storeStatus) : null;
  }

  if (startsWith(path, CUSTOMER_PAGES)) {
    return loggedIn ? null : `/login?next=${next}`;
  }

  if (startsWith(path, ["/admin"])) {
    if (!loggedIn) return `/login?next=${next}`;
    return a.role === "admin" ? null : homeFor(a.role, a.storeStatus);
  }

  if (startsWith(path, ["/vendor"])) {
    if (!loggedIn) return `/login?next=${next}`;
    if (a.role !== "vendor") return homeFor(a.role, a.storeStatus);
    const onApply = path === "/vendor/apply";
    const onPending = path === "/vendor/pending";
    switch (a.storeStatus) {
      case null:
        return onApply ? null : "/vendor/apply";
      case "approved":
        return onApply || onPending ? "/vendor" : null;
      case "rejected":
        return onApply || onPending ? null : "/vendor/pending";
      default: // pending, suspended
        return onPending ? null : "/vendor/pending";
    }
  }
  return null;
}
