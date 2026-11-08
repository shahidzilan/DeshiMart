import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

/** Used wherever a list or page could be empty. Never leave a blank area (DESIGN.md). */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-4 border border-line-strong rounded-md p-6 md:p-10",
        className
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-md border border-line-strong">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="space-y-1.5">
        <h3 className="text-2xl">{title}</h3>
        <p className="max-w-prose text-ink-soft">{description}</p>
      </div>
      {action}
    </div>
  );
}
