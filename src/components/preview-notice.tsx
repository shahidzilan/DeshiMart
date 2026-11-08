import { Eye } from "lucide-react";
import { hasSupabaseEnv } from "@/lib/supabase/env";

/** Thin bar shown on every page while no database is connected. */
export function PreviewBanner() {
  if (hasSupabaseEnv()) return null;
  return (
    <div className="surface-ink bg-ink text-paper">
      <p className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 py-2 text-xs md:px-8">
        <Eye className="size-3.5 shrink-0" aria-hidden />
        <span>
          <strong className="font-medium">Preview mode.</strong> You are seeing sample products. Accounts, orders and
          dashboards start working once Supabase is connected (docs/SETUP.md).
        </span>
      </p>
    </div>
  );
}

/** Inline note for features that need the database. */
export function PreviewNote({ children }: { children: React.ReactNode }) {
  if (hasSupabaseEnv()) return null;
  return (
    <p role="status" className="mb-6 flex items-start gap-2 rounded-md border border-ink p-3 text-sm">
      <Eye className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
