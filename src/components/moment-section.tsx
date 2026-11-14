"use client";

import { useEffect, useRef } from "react";

/* The kit's moment loader, copied unchanged from the taste skill into public/assets/moments. */
const LOADER = "/assets/moments/moments.js";

type MomentApi = { destroy?: () => void } | null;
type MomentsModule = { mount: (el: HTMLElement) => Promise<MomentApi> };

/*
 * A section that carries the page's one dealt moment (taste-skill moments.md). The words are in the
 * HTML in their finished state; the loader adds the motion once it arrives, and leaves the section
 * as written without script, under reduced motion, or if the module fails.
 */
export function MomentSection({
  moment,
  opts,
  children,
  ...props
}: { moment: string; opts?: Record<string, unknown> } & React.ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let api: MomentApi = null;
    (import(/* webpackIgnore: true */ /* turbopackIgnore: true */ LOADER) as Promise<MomentsModule>)
      .then((m) => m.mount(el))
      .then((a) => {
        api = a;
      })
      .catch(() => el.classList.add("mo-safe"));
    // Strict mode re-runs effects on the same element; only a section that has left the page is torn down.
    return () => {
      setTimeout(() => {
        if (!el.isConnected) api?.destroy?.();
      }, 0);
    };
  }, []);

  return (
    <section ref={ref} data-moment={moment} data-moment-opts={opts ? JSON.stringify(opts) : undefined} {...props}>
      {children}
    </section>
  );
}
