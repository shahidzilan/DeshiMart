import { Check, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";

export const ORDER_STEPS = ["pending", "confirmed", "shipped", "delivered"] as const;
export type OrderStatus = (typeof ORDER_STEPS)[number] | "cancelled";

const STEP_LABELS: Record<(typeof ORDER_STEPS)[number], { title: string; hint: string }> = {
  pending: { title: "Order placed", hint: "Waiting for the seller to confirm" },
  confirmed: { title: "Confirmed", hint: "The seller is preparing your items" },
  shipped: { title: "Shipped", hint: "On the way to you" },
  delivered: { title: "Delivered", hint: "Paid in cash on delivery" },
};

type OrderTimelineProps = {
  status: OrderStatus;
  /** Optional ISO timestamps per step, shown under each reached step. */
  timestamps?: Partial<Record<OrderStatus, string>>;
  className?: string;
};

export function OrderTimeline({ status, timestamps = {}, className }: OrderTimelineProps) {
  if (status === "cancelled") {
    return (
      <div className={cn("flex items-start gap-3 rounded-md border border-ink p-4", className)}>
        <CircleX className="mt-0.5 size-5 shrink-0" aria-hidden />
        <div>
          <p className="font-medium">Order cancelled</p>
          <p className="text-sm text-ink-soft">
            This order was cancelled. Any reserved stock has been returned.
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = ORDER_STEPS.indexOf(status);

  return (
    <ol className={cn("relative", className)} aria-label="Order status">
      {ORDER_STEPS.map((step, i) => {
        const reached = i <= currentIndex;
        const isCurrent = i === currentIndex;
        const isLast = i === ORDER_STEPS.length - 1;
        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0" aria-current={isCurrent ? "step" : undefined}>
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-7 left-[13px] h-[calc(100%-1.75rem)] w-px",
                  i < currentIndex ? "bg-forest" : "bg-line-strong"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-sm border text-xs font-medium",
                reached ? "border-forest bg-forest text-paper" : "border-line-strong bg-paper text-ink-soft"
              )}
            >
              {reached ? <Check className="size-4" aria-hidden /> : i + 1}
            </span>
            <div className="pt-0.5">
              <p className={cn("font-medium", !reached && "text-ink-soft")}>
                {STEP_LABELS[step].title}
                <span className="sr-only">{reached ? " (done)" : " (upcoming)"}</span>
              </p>
              <p className="text-sm text-ink-soft">
                {timestamps[step]
                  ? new Date(timestamps[step]!).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : STEP_LABELS[step].hint}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
