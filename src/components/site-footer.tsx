import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      { href: "/category/handicraft", label: "Handicraft" },
      { href: "/category/gi-product", label: "GI products" },
      { href: "/category/fresh-farm", label: "Fresh farm" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    title: "Sell",
    links: [
      { href: "/signup?role=vendor", label: "Open a store" },
      { href: "/vendor", label: "Vendor dashboard" },
      { href: "/orders", label: "Track an order" },
    ],
  },
];

/*
 * The site footer on the ink ground (taste-skill: footer-dark, the name large and the columns right).
 * On the storefront it is also the page's closing section: row 1 the close (shown only there, see
 * ".closing__close" in globals.css), row 2 the links and the legal row with the one credits line.
 */
export function SiteFooter() {
  return (
    <footer className="closing surface-ink mt-auto bg-ink py-12 text-paper md:py-16" aria-label="Site footer">
      <div className="wrap">
        <div className="closing__close">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
            <div className="lg:col-span-7">
              <h2 className="max-w-[20ch] text-balance">Order from makers and farmers across Bangladesh</h2>
              <p className="mt-4 max-w-[48ch] text-lead text-paper/80">
                Browse and fill a cart without an account; you only sign up at checkout.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9 lg:items-end">
              <Button asChild size="lg" className="w-full lg:w-auto">
                <Link href="/shop#categories">
                  Shop by category
                  <ArrowRight className="nudge-right" aria-hidden />
                </Link>
              </Button>
              <Link href="/signup?role=vendor" className="nav-word inline-flex h-11 items-center self-start font-medium lg:self-end">
                Open a store
              </Link>
            </div>
          </div>
        </div>

        <div className="closing__links">
          <div className="grid gap-10 md:grid-cols-12 md:gap-6">
            <div className="space-y-4 md:col-span-6">
              <Logo inverse className="text-5xl md:text-7xl" />
              <p className="max-w-sm text-paper/80">{siteConfig.description}</p>
            </div>
            {COLUMNS.map((c, i) => (
              <div key={c.title} className={i === 0 ? "md:col-span-3 md:col-start-7" : "md:col-span-3"}>
                <h3 className="font-sans text-[13px] font-medium text-paper/80">{c.title}</h3>
                <ul className="mt-2">
                  {c.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="nav-word inline-flex h-11 items-center">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-1 border-t border-paper/20 pt-4 text-sm text-paper/80 sm:flex-row sm:items-center sm:justify-between">
            <p>{siteConfig.name}. Cash on delivery across Bangladesh, prices in taka.</p>
            <Link href="/credits" className="nav-word inline-flex h-11 items-center">
              Photographs via Wikimedia Commons
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
