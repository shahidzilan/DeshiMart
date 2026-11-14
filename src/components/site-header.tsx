import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { AccountMenu } from "@/components/account-menu";
import { MobileMenu } from "@/components/mobile-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CartButton, CartDrawer } from "@/features/cart/cart-drawer";

const NAV = [
  { href: "/category/handicraft", label: "Handicraft" },
  { href: "/category/gi-product", label: "GI products" },
  { href: "/category/fresh-farm", label: "Fresh farm" },
];

/*
 * One fixed, opaque bar on the page's .wrap (taste-skill system.md, Nav): the logo on the left
 * line, the main button ending on the right one. Under 1024px the words move into the menu sheet.
 */
export function SiteHeader() {
  return (
    <header className="nav fixed inset-x-0 top-0 z-40 h-[var(--nav)] border-b border-line bg-paper">
      <div className="wrap flex h-full items-center gap-8">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="nav-word inline-flex h-11 items-center text-[15px] font-medium whitespace-nowrap">
              {n.label}
            </Link>
          ))}
          <Link href="/search" className="nav-word inline-flex h-11 items-center gap-1.5 text-[15px] font-medium">
            <Search className="size-4" aria-hidden />
            Search
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Suspense fallback={<Skeleton className="h-8 w-14" />}>
            <AccountMenu />
          </Suspense>
          <CartButton />
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href="/shop#categories">
              Shop by category
              <ArrowRight className="nudge-right" aria-hidden />
            </Link>
          </Button>
          <MobileMenu items={NAV} className="lg:hidden" />
        </div>
      </div>
      <CartDrawer />
    </header>
  );
}
