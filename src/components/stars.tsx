import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only star rating: whole stars filled to the rounded average, in the current text colour (forest by default). */
export function Stars({ value, count, size = "sm", className }: { value: number; count?: number; size?: "sm" | "md"; className?: string }) {
  const filled = Math.round(value);
  const label =
    count == null ? `Rated ${value} out of 5` : `Rated ${value.toFixed(1)} out of 5 from ${count} review${count === 1 ? "" : "s"}`;
  return (
    <span role="img" aria-label={label} className={cn("inline-flex items-center gap-1 text-forest", className)}>
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} className={size === "md" ? "size-5" : "size-3.5"} fill={i <= filled ? "currentColor" : "none"} strokeWidth={1.75} />
        ))}
      </span>
      {count != null && <span className="text-xs tabular-nums opacity-80">({count})</span>}
    </span>
  );
}
