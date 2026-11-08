"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type ShellNavItem = { href: string; label: string; icon: React.ReactNode; exact?: boolean };

type NavProps = { items: ShellNavItem[]; orientation: "vertical" | "horizontal" };

export function ShellNav({ items, orientation }: NavProps) {
  const pathname = usePathname();
  const isActive = (i: ShellNavItem) => (i.exact ? pathname === i.href : pathname === i.href || pathname.startsWith(`${i.href}/`));
  return <NavList items={items} orientation={orientation} isActive={isActive} />;
}

/** Same nav without the active state, shown while the URL is not yet known (prerender). */
export function ShellNavStatic({ items, orientation }: NavProps) {
  return <NavList items={items} orientation={orientation} isActive={() => false} />;
}

function NavList({ items, orientation, isActive }: NavProps & { isActive: (i: ShellNavItem) => boolean }) {

  return (
    <nav aria-label="Section">
      <ul className={cn(orientation === "vertical" ? "space-y-1" : "flex gap-1 overflow-x-auto border-t border-line px-2 py-2")}>
        {items.map((i) => {
          const active = isActive(i);
          return (
            <li key={i.href} className="shrink-0">
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors duration-150 [&_svg]:size-4",
                  active ? "bg-ink text-paper" : "hover:bg-line"
                )}
              >
                {i.icon}
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
