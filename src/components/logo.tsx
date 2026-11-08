import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function Logo({ href = "/shop", className, inverse }: { href?: string; className?: string; inverse?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("font-heading text-2xl leading-none tracking-tight", inverse ? "text-paper" : "text-ink", className)}
    >
      {siteConfig.name}
      <span className={inverse ? "text-paper" : "text-forest"}>.</span>
    </Link>
  );
}
