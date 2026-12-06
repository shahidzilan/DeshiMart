import Link from "next/link";
import type { Session } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { signOutAction } from "./actions";

const ACCOUNT = { admin: "the admin account", vendor: "a seller account", customer: "a customer account" } as const;
const AREA = {
  admin: { href: "/admin", label: "Go to the admin panel" },
  vendor: { href: "/vendor", label: "Go to your store" },
  customer: { href: "/shop", label: "Keep shopping" },
} as const;

/**
 * Shown on login and "Join as a vendor" when someone is already logged in (often in another tab):
 * says which account it is and lets them log out first, instead of silently sending them elsewhere.
 */
export function SignedInNotice({ session, task, then }: { session: Session; task: string; then: "login" | "signup" | "vendor-signup" }) {
  const { role } = session.profile;
  return (
    <>
      <p className="text-lg text-ink-soft">
        You&apos;re logged in with <span className="font-medium break-all text-ink">{session.email}</span>, which is {ACCOUNT[role]}. {task}
      </p>
      <p className="mt-3 text-sm text-ink-soft">
        A browser stays logged in to one account in all its tabs. To use two accounts side by side, open the second one in a
        private (Incognito) window.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <form action={signOutAction}>
          <input type="hidden" name="then" value={then} />
          <Button type="submit" size="lg">
            Log out and continue
          </Button>
        </form>
        <Button asChild variant="outline" size="lg">
          <Link href={AREA[role].href}>{AREA[role].label}</Link>
        </Button>
      </div>
    </>
  );
}
