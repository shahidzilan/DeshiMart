"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: "default" | "sm";
  className?: string;
  /** Id for the number field, so a visible <label htmlFor> can name it. */
  id?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 999,
  label = "Quantity",
  size = "default",
  className,
  id,
}: QuantityStepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const box = size === "sm" ? "size-8" : "size-11";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex items-stretch rounded-md border border-ink", className)}
    >
      <button
        type="button"
        className={cn(box, "flex items-center justify-center transition-colors duration-150 hover:bg-ink hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink")}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        className={cn(
          size === "sm" ? "w-10 text-sm" : "w-12",
          "border-x border-ink bg-transparent text-center tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        )}
        value={value}
        min={min}
        max={max}
        aria-label={label}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(clamp(n));
        }}
      />
      <button
        type="button"
        className={cn(box, "flex items-center justify-center transition-colors duration-150 hover:bg-ink hover:text-paper disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink")}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
