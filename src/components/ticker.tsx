"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A slow, looping band of words. It pauses on hover and keyboard focus, and has its
 * own pause button (anything moving for more than five seconds must be stoppable).
 * Under reduced motion it stands still.
 */
export function Ticker({ items, label, className }: { items: string[]; label: string; className?: string }) {
  const [paused, setPaused] = useState(false);
  const run = (
    <ul className="flex shrink-0 items-center">
      {items.map((item) => (
        <li key={item} className="flex items-center">
          <span className="px-6 font-heading text-2xl whitespace-nowrap md:px-10 md:text-4xl">{item}</span>
          <span aria-hidden className="size-1.5 rotate-45 bg-current opacity-60" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={label} className={cn("ticker flex items-center", className)} data-paused={paused}>
      <div className="min-w-0 flex-1 overflow-clip">
        <div className="ticker-track py-6 md:py-8">
          {run}
          <div aria-hidden className="flex">
            {run}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mx-3 grid size-10 shrink-0 place-items-center rounded-md border border-current/40 transition-colors duration-150 hover:border-current md:mx-6"
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        <span className="sr-only">{paused ? "Play the moving list" : "Pause the moving list"}</span>
      </button>
    </section>
  );
}
