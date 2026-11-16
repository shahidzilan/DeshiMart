import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/*
 * The logo: a woven basket and the name. The handle and rim follow the text colour (ink, or paper
 * when inverse), the basket is forest, and the weave is cut in the background colour.
 * Motion ("Logo" in globals.css): the handle settles in on load and lifts when the logo is hovered.
 */
export function Logo({ href = "/", className, inverse }: { href?: string; className?: string; inverse?: boolean }) {
  const weave = inverse ? "var(--ink)" : "var(--paper)";
  return (
    <Link
      href={href}
      className={cn(
        "logo inline-flex items-center gap-[0.3em] font-heading text-2xl leading-none tracking-tight",
        inverse ? "text-paper" : "text-ink",
        className
      )}
    >
      <svg viewBox="4 6 56 56" className="size-[1.2em] shrink-0" aria-hidden>
        <path className="logo-handle" d="M14 28 C14 8 50 8 50 28" fill="none" stroke="currentColor" strokeWidth="4" />
        <rect x="6" y="26" width="52" height="7" rx="2" fill="currentColor" />
        <path d="M9 33 H55 L50 56 Q49 59 46 59 H18 Q15 59 14 56 Z" fill="var(--forest)" />
        <g className="logo-weave" stroke={weave} strokeWidth="2.5">
          <path d="M11 41 H53 M13 49 H51" />
          <path d="M22 33 V59 M32 33 V59 M42 33 V59" strokeDasharray="4 4" />
        </g>
      </svg>
      {siteConfig.name}
    </Link>
  );
}
