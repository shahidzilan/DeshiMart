"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const KEY = "deshimart-account-changed";

/**
 * A browser holds one login for all its tabs. When another tab logs in, logs out or switches
 * account, this tab would keep showing the old account while every click acts as the new one.
 * So each time the tab comes back into view it asks which account is logged in, and reloads if
 * that is not the account the page was drawn for.
 */
export function TabSync({ userId, who }: { userId: string | null; who: string | null }) {
  useEffect(() => {
    const reloadedAt = Number(sessionStorage.getItem(KEY) ?? 0);
    if (reloadedAt) {
      sessionStorage.removeItem(KEY);
      toast("Your account changed in another tab", {
        description: `${who ? `This tab is now logged in as ${who}.` : "This tab is now logged out."} A browser can be logged in to only one account at a time, in all its tabs. To use two accounts side by side, open the second one in a private (Incognito) window.`,
        duration: 12000,
      });
    }

    let busy = false;
    async function check() {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        if (!res.ok) return;
        const { userId: now } = (await res.json()) as { userId: string | null };
        // The time check stops a reload loop if the two answers ever disagree for another reason.
        if (now !== userId && Date.now() - reloadedAt > 10_000) {
          sessionStorage.setItem(KEY, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Offline or the server is busy: try again next time the tab comes into view.
      } finally {
        busy = false;
      }
    }

    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [userId, who]);

  return null;
}
