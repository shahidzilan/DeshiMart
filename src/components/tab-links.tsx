import Link from "next/link";
import { cn } from "@/lib/utils";

/** URL-driven tabs (work without JavaScript, shareable). */
export function TabLinks({ tabs, active }: { tabs: { key: string; label: string; href: string; count?: number }[]; active: string }) {
  return (
    <nav aria-label="Filter" className="mb-6 flex gap-1 overflow-x-auto border-b border-line-strong">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? "page" : undefined}
          className={cn(
            "shrink-0 border-b-2 px-3 py-2 text-sm",
            t.key === active ? "border-ink font-medium" : "border-transparent text-ink-soft hover:text-ink"
          )}
        >
          {t.label}
          {t.count != null && <span className="ml-1.5 tabular-nums">({t.count})</span>}
        </Link>
      ))}
    </nav>
  );
}
