import Link from "next/link";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="surface-forest mt-auto bg-forest text-paper">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 md:grid-cols-[2fr_1fr_1fr] md:px-8">
        <div className="space-y-3">
          <Logo inverse />
          <p className="max-w-sm text-sm text-paper/80">{siteConfig.description}</p>
        </div>
        <div>
          <p className="mb-3 text-xs font-medium tracking-wide text-paper/80 uppercase">Shop</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:underline" href="/category/handicraft">Handicraft</Link></li>
            <li><Link className="hover:underline" href="/category/gi-product">GI Product</Link></li>
            <li><Link className="hover:underline" href="/category/fresh-farm">Fresh Farm</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-medium tracking-wide text-paper/80 uppercase">Sell</p>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:underline" href="/signup?role=vendor">Open a store</Link></li>
            <li><Link className="hover:underline" href="/vendor">Vendor dashboard</Link></li>
            <li><Link className="hover:underline" href="/orders">Track an order</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/20">
        <p className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-paper/80 md:px-8">
          Cash on delivery across Bangladesh. Prices in Bangladeshi taka.
        </p>
      </div>
    </footer>
  );
}
