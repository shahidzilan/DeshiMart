import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Native <select>: best on phones for long lists like the 64 districts. */
export function NativeSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "h-10 w-full appearance-none rounded-md border border-ink bg-paper pr-9 pl-3 text-base outline-none disabled:opacity-50 md:text-sm",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" aria-hidden />
    </div>
  );
}
