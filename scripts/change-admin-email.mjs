// Moves the admin account to a new email address. The password, role and everything else stay the same.
// Run with: node --env-file=.env.local scripts/change-admin-email.mjs old@example.com new@example.com
// The new address is marked confirmed straight away, so no confirmation email is needed.
import { createClient } from "@supabase/supabase-js";

const [oldEmail, newEmail] = process.argv.slice(2).map((e) => e?.trim().toLowerCase());
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const looksLikeEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e ?? "");

if (!url || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
if (!looksLikeEmail(oldEmail) || !looksLikeEmail(newEmail) || oldEmail === newEmail) {
  console.error("Usage: node --env-file=.env.local scripts/change-admin-email.mjs old@example.com new@example.com");
  process.exit(1);
}

const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

// shortcut: reads the first 1000 accounts only; page through listUsers if the site ever has more.
const { data: list, error: listError } = await db.auth.admin.listUsers({ perPage: 1000 });
if (listError) throw listError;
const user = list.users.find((u) => u.email?.toLowerCase() === oldEmail);
if (!user) {
  console.error(`No account uses ${oldEmail}.`);
  process.exit(1);
}
if (list.users.some((u) => u.email?.toLowerCase() === newEmail)) {
  console.error(`${newEmail} already has an account on the site. Use an address that hasn't signed up.`);
  process.exit(1);
}

const { data: profile, error: profileError } = await db.from("profiles").select("role").eq("id", user.id).single();
if (profileError) throw profileError;
if (profile.role !== "admin") {
  console.error(`${oldEmail} is not the admin account, so nothing was changed.`);
  process.exit(1);
}

const { error } = await db.auth.admin.updateUserById(user.id, { email: newEmail, email_confirm: true });
if (error) throw error;
console.log(`Done: the admin account now signs in with ${newEmail}. The password has not changed.`);
