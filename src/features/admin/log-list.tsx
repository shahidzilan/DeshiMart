import Link from "next/link";
import type { AdminLog } from "@/types/db";

const LABELS: Record<string, string> = {
  "store.approve": "Approved store",
  "store.reject": "Rejected store",
  "store.suspend": "Suspended store",
  "store.restore": "Restored store",
  "product.approve": "Approved product",
  "product.reject": "Rejected product",
  "product.hide": "Hid product",
  "product.unhide": "Unhid product",
  "product.delete": "Removed product",
  "user.suspend": "Suspended user",
  "user.restore": "Restored user",
  "setting.update": "Changed setting",
  "category.update": "Edited category",
};

export function describeLog(l: AdminLog) {
  return LABELS[l.action] ?? l.action.replace(".", " ");
}

function targetHref(l: AdminLog): string | null {
  if (l.target_type === "store") return `/admin/stores/${l.target_id}`;
  if (l.target_type === "order_item") return null;
  if (l.target_type === "setting") return "/admin/settings";
  if (l.target_type === "category") return "/admin/categories";
  return null;
}

export function LogList({ logs, adminNames }: { logs: AdminLog[]; adminNames: Record<string, string> }) {
  if (logs.length === 0) {
    return <p className="rounded-md border border-line-strong p-4 text-ink-soft">No admin actions yet. Approvals, rejections and other changes will be recorded here.</p>;
  }
  return (
    <ol className="divide-y divide-line rounded-md border border-line-strong">
      {logs.map((l) => {
        const href = targetHref(l);
        return (
          <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
            <div className="min-w-0">
              <p>
                <span className="font-medium">{describeLog(l)}</span>
                {l.note && (
                  <span className="text-ink-soft">
                    {" "}&middot; {href ? <Link href={href} className="underline-offset-4 hover:underline">{l.note}</Link> : l.note}
                  </span>
                )}
              </p>
              <p className="text-xs text-ink-soft">by {l.admin_id ? (adminNames[l.admin_id] ?? "admin") : "system"}</p>
            </div>
            <time className="text-sm text-ink-soft tabular-nums" dateTime={l.created_at}>
              {new Date(l.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </time>
          </li>
        );
      })}
    </ol>
  );
}
