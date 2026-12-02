import { Suspense } from "react";
import Link from "next/link";
import { Store } from "lucide-react";
import { Logo } from "@/components/logo";
import { AccountMenu } from "@/components/account-menu";
import { HeaderSearch } from "@/components/header-search";
import { MobileMenu } from "@/components/mobile-menu";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CartButton, CartDrawer } from "@/features/cart/cart-drawer";

/* The menu row: Home, the three categories and the Blog. Track an order lives in the footer and the account menu. */
const NAV = [
  { href: "/", label: "Home" },
  { href: "/category/handicraft", label: "Handicraft" },
  { href: "/category/gi-product", label: "GI products" },
  { href: "/category/fresh-farm", label: "Fresh farm" },
  { href: "/blog", label: "Blog" },
];

/* Store header: logo, search, account, cart and "Join as a vendor"; the categories on a green bar below. */
export function SiteHeader() {
  return (
    <header className="nav sticky top-0 z-40 border-b border-line bg-paper">
      <div className="wrap flex h-16 items-center gap-4 lg:gap-8">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Logo />
        <HeaderSearch className="hidden max-w-xl flex-1 md:block" />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Suspense fallback={<Skeleton className="h-8 w-14" />}>
            <AccountMenu />
          </Suspense>
          <CartButton />
          <Button asChild size="lg" className="hidden sm:inline-flex">
            <Link href="/signup?role=vendor">
              <Store aria-hidden />
              Join as a vendor
            </Link>
          </Button>
          <MobileMenu items={NAV} className="md:hidden" />
        </div>
      </div>
      <nav aria-label="Categories" className="surface-forest bg-forest text-paper">
        <div className="wrap flex gap-6 overflow-x-auto">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="nav-word inline-flex h-11 shrink-0 items-center text-[15px] font-medium">
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
      <CartDrawer />
    </header>
  );
}
