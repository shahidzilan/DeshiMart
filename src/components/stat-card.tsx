import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  href,
  emphasis,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
  emphasis?: boolean;
}) {
  const body = (
    <>
      <p className={cn("text-sm", emphasis ? "text-paper/80" : "text-ink-soft")}>{label}</p>
      <p className="mt-2 font-heading text-4xl tabular-nums">{value}</p>
      {(hint || href) && (
        <p className={cn("mt-2 flex items-center gap-1 text-sm", emphasis ? "text-paper/80" : "text-ink-soft")}>
          {hint}
          {href && <ArrowRight className="size-3.5" aria-hidden />}
        </p>
      )}
    </>
  );
  const cls = cn(
    "block rounded-md border p-5 transition-colors duration-150",
    emphasis ? "surface-ink border-forest bg-forest text-paper" : "border-line-strong",
    href && (emphasis ? "hover:border-ink hover:bg-ink" : "hover:border-ink")
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
