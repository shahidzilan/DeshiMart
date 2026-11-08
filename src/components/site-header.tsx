import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { HeaderSearch } from "@/components/header-search";
import { AccountMenu } from "@/components/account-menu";
import { CartButton, CartDrawer } from "@/features/cart/cart-drawer";
import { Skeleton } from "@/components/ui/skeleton";

const NAV = [
  { href: "/category/handicraft", label: "Handicraft" },
  { href: "/category/gi-product", label: "GI Product" },
  { href: "/category/fresh-farm", label: "Fresh Farm" },
];

export function SiteHeader() {
  return (
    <header className="z-40 border-b border-line-strong bg-paper md:sticky md:top-0">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 md:px-8">
        <Logo />
        <nav aria-label="Categories" className="hidden items-center gap-5 text-sm lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="underline-offset-4 hover:text-forest hover:underline">
              {n.label}
            </Link>
          ))}
        </nav>
        <HeaderSearch className="ml-auto hidden w-full max-w-sm md:block" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Suspense fallback={<Skeleton className="h-8 w-20" />}>
            <AccountMenu />
          </Suspense>
          <CartButton />
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <HeaderSearch />
      </div>
      <nav aria-label="Categories" className="flex gap-5 overflow-x-auto border-t border-line px-4 py-2 text-sm lg:hidden">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 hover:text-forest hover:underline">
            {n.label}
          </Link>
        ))}
      </nav>
      <CartDrawer />
    </header>
  );
}
