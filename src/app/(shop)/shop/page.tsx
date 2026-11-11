import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { getCategories, listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryUrlSlug } from "@/config/constants";
import { formatPricePerUnit } from "@/lib/format";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { SplitWords } from "@/components/split-words";
import { Ticker } from "@/components/ticker";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop Bangladeshi handicrafts, GI products and fresh farm goods from approved vendors.",
};

/* Library stand-ins (Wikimedia Commons) until vendors supply their own photographs. */
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const PHOTOS = {
  loom: {
    src: `${COMMONS}/4/4b/Hands_and_threads.jpg/1920px-Hands_and_threads.jpg`,
    alt: "Weathered hands drawing taut red threads across the fingers at a loom",
    position: "60% 50%",
  },
  hive: {
    src: `${COMMONS}/2/2e/Honey_comb_frame_2017.jpg/1920px-Honey_comb_frame_2017.jpg`,
    alt: "Hands holding up a wooden hive frame covered with honeybees",
    position: "45% 50%",
  },
};

/* Each door's next colour wipes up from the bottom on hover (".door" in globals.css). */
const DOOR: Record<CategorySlug, string> = {
  handicraft: "border-ink bg-paper text-ink [--door-wipe:var(--ink)] hover:text-paper focus-visible:text-paper",
  gi_product: "surface-ink border-ink bg-ink text-paper [--door-wipe:var(--forest)] hover:border-forest",
  fresh_farm: "surface-forest border-forest bg-forest text-paper [--door-wipe:var(--ink)] hover:border-ink",
};

const DOOR_LINE: Record<CategorySlug, string> = {
  handicraft: "Kantha, shital pati, terracotta and brass",
  gi_product: "Jamdani, Bogura doi, Kalijira rice",
  fresh_farm: "Mangoes, honey, eggs and mustard oil",
};

/* The signature: three doors into the market, one per category, in the three colours. */
async function Doors() {
  const categories = await getCategories();
  return (
    <nav aria-label="Shop by category" className="grid gap-3">
      {categories.map((c, i) => (
        <Link
          key={c.id}
          style={{ "--i": i + 4 } as React.CSSProperties}
          href={`/category/${categoryUrlSlug(c.slug)}`}
          className={cn(
            "door enter group grid min-h-32 grid-cols-[minmax(0,1fr)_auto] items-end gap-6 rounded-md border p-6 transition-colors duration-500 active:opacity-90 md:min-h-40 md:p-8",
            DOOR[c.slug]
          )}
        >
          <span className="min-w-0">
            <span className="block font-heading text-4xl leading-none md:text-5xl">{c.name}</span>
            <span className="mt-3 block text-base opacity-80">{DOOR_LINE[c.slug]}</span>
          </span>
          <ArrowUpRight className="nudge-diag size-8 self-start" aria-hidden />
        </Link>
      ))}
    </nav>
  );
}

function Photo({ photo, className, sizes, priority }: { photo: (typeof PHOTOS)["loom"]; className?: string; sizes: string; priority?: boolean }) {
  return (
    <div data-slot={photo === PHOTOS.loom ? "handicraft" : "fresh-farm"} data-alt={photo.alt} className={cn("settle relative overflow-hidden rounded-md bg-line", className)}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        style={{ objectPosition: photo.position }}
      />
    </div>
  );
}

async function Featured({ category, limit, gridClassName }: { category: CategorySlug; limit: number; gridClassName?: string }) {
  const items = await listProducts({ category, limit });
  return (
    <ProductGrid
      items={items}
      category={category}
      gridClassName={gridClassName}
      emptyTitle="Coming soon"
      emptyText="Vendors are adding products to this category. Check back shortly."
    />
  );
}

/* GI products as an index: the place is the point, so it gets its own column. */
async function GiIndex() {
  const items = await listProducts({ category: "gi_product", limit: 5 });
  if (items.length === 0) {
    return <p className="text-lg text-paper/80">Vendors are adding GI products. Check back shortly.</p>;
  }
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">GI products with their place of origin, seller and price</caption>
      <thead>
        <tr className="border-b border-paper/30 text-sm text-paper/80">
          <th scope="col" className="pb-3 font-normal">Product</th>
          <th scope="col" className="hidden pb-3 font-normal md:table-cell">Origin</th>
          <th scope="col" className="hidden pb-3 font-normal md:table-cell">Sold by</th>
          <th scope="col" className="pb-3 text-right font-normal">Price</th>
        </tr>
      </thead>
      <tbody>
        {items.map((p) => (
          <tr key={p.id} className="group reveal border-b border-paper/20">
            <td className="py-5 pr-4 md:py-6">
              <Link href={p.href} className="draw-line font-heading text-2xl md:text-title">
                {p.name}
              </Link>
              <span className="mt-1 block text-sm text-paper/80 md:hidden">{p.originDistrict}</span>
            </td>
            <td className="hidden py-6 pr-4 md:table-cell">{p.originDistrict}</td>
            <td className="hidden py-6 pr-4 text-paper/80 md:table-cell">{p.storeName}</td>
            <td className="py-5 text-right whitespace-nowrap tabular-nums md:py-6">{formatPricePerUnit(p.price, p.unit)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const FACTS = [
  { title: "Cash on delivery", line: "Pay the courier when the parcel is in your hands. No card needed." },
  { title: "Every store is reviewed", line: "Our team checks each vendor before a single product goes live." },
  { title: "Sent by the maker", line: "Each store packs its own items, so one order can arrive in parts." },
  { title: "Cancel while it is pending", line: "Change your mind before the seller confirms, and nothing is owed." },
];

export default function ShopPage() {
  return (
    <>
      {/* Hero: Counter. The doors are the action. */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 md:flex md:min-h-[calc(100svh-6.5rem)] md:items-center md:px-8 md:py-16">
        <div className="grid w-full gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
          <div className="min-w-0 self-center">
            <h1 className="max-w-[12ch] text-display leading-[1.02] tracking-[-0.02em] text-balance break-words">
              <SplitWords text="Craft, heritage and harvest from every district." />
            </h1>
            <p className="enter mt-6 max-w-[34ch] text-lead text-ink-soft text-pretty" style={{ "--i": 6 } as React.CSSProperties}>
              Straight from approved makers and farmers, paid in cash at your door.
            </p>
            <p className="enter mt-8" style={{ "--i": 7 } as React.CSSProperties}>
              <Link href="/signup?role=vendor" className="draw-line font-medium text-forest hover:text-ink">
                Sell on {siteConfig.name}
              </Link>
            </p>
          </div>
          <Suspense fallback={<div className="grid gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40" />)}</div>}>
            <Doors />
          </Suspense>
        </div>
      </section>

      <Ticker
        label="What you can buy here"
        className="surface-forest bg-forest text-paper"
        items={["Nakshi kantha", "Dhakai jamdani", "Himsagar mango", "Shital pati", "Bogura doi", "Rangpur shataranji", "Khejur gur", "Kalijira rice", "Sundarban honey", "Terracotta"]}
      />

      {/* Handicraft: split, photograph left. */}
      <section className="py-20 md:py-32">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:px-8">
          <Photo photo={PHOTOS.loom} sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5] md:aspect-auto md:min-h-[560px]" />
          <div className="min-w-0">
            <h2 className="reveal text-section leading-[1.05] text-balance">Made slowly, by hand</h2>
            <p className="reveal mt-4 max-w-[48ch] text-lead text-ink-soft">
              Nakshi kantha, shital pati, terracotta, jute and brass from artisans across Bangladesh.
            </p>
            <div className="reveal mt-12">
              <Suspense fallback={<ProductGridSkeleton count={3} />}>
                <Featured category="handicraft" limit={3} gridClassName="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3" />
              </Suspense>
            </div>
            <Button asChild variant="outline" className="mt-10 h-12 px-6">
              <Link href="/category/handicraft">Shop all handicraft</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* GI Product: ink band, an index of products by place. */}
      <section className="surface-ink bg-ink py-20 text-paper md:py-28">
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          <div className="grid gap-4 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-end md:gap-16">
            <h2 className="reveal text-section leading-[1.05] text-balance">Only from where it comes from</h2>
            <p className="reveal max-w-[44ch] text-lead text-paper/80">
              Geographical Indication goods, each tied by law to the district that made it famous.
            </p>
          </div>
          <div className="reveal mt-14">
            <Suspense fallback={<Skeleton className="h-72 w-full bg-paper/10" />}>
              <GiIndex />
            </Suspense>
          </div>
          <Button asChild variant="inverse" className="mt-10 h-12 px-6">
            <Link href="/category/gi-product">Shop all GI products</Link>
          </Button>
        </div>
      </section>

      {/* Fresh Farm: split, photograph right (the one mirror). */}
      <section className="py-24 md:py-36">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-12 md:px-8">
          <div className="min-w-0">
            <h2 className="reveal text-section leading-[1.05] text-balance">Just harvested</h2>
            <p className="reveal mt-4 max-w-[48ch] text-lead text-ink-soft">
              Fruit, eggs, honey and oils, sent from the farm with the day it was picked.
            </p>
            <div className="reveal mt-12">
              <Suspense fallback={<ProductGridSkeleton count={4} />}>
                <Featured category="fresh_farm" limit={4} gridClassName="grid grid-cols-2 gap-x-6 gap-y-12" />
              </Suspense>
            </div>
            <Button asChild className="mt-10 h-12 px-6">
              <Link href="/category/fresh-farm">Shop all fresh farm</Link>
            </Button>
          </div>
          <Photo photo={PHOTOS.hive} sizes="(min-width: 768px) 35vw, 100vw" className="order-first aspect-[4/5] md:order-none md:aspect-auto md:min-h-[640px]" />
        </div>
      </section>

      {/* How an order works: rows beside a head. */}
      <section className="border-t border-line-strong py-20 md:py-28">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12 md:px-8">
          <h2 className="reveal text-section leading-[1.05] text-balance">How an order reaches you</h2>
          <dl className="border-t border-ink">
            {FACTS.map((f) => (
              <div key={f.title} className="reveal grid gap-2 border-b border-line-strong py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8 md:py-9">
                <dt className="font-heading text-title leading-tight">{f.title}</dt>
                <dd className="text-ink-soft md:pt-1">{f.line}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Close: the second door, for sellers. */}
      <section className="surface-ink bg-ink py-20 text-paper md:py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:gap-16 md:px-8">
          <div>
            <h2 className="reveal text-section leading-[1.05] text-balance">Make it or grow it? Sell it here.</h2>
            <p className="mt-4 max-w-[44ch] text-lead text-paper/80">
              Apply with your store details. Once approved, list products and take orders nationwide.
            </p>
          </div>
          <div className="md:justify-self-end">
            <Button asChild variant="inverse" className="h-12 px-6">
              <Link href="/signup?role=vendor">Apply to sell</Link>
            </Button>
          </div>
        </div>
      </section>

      <p data-credits className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-ink-soft md:px-8">
        Photographs:{" "}
        <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Hands_and_threads.jpg">Alberto Buscató Vázquez</a> (CC BY-SA 4.0),{" "}
        <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Honey_comb_frame_2017.jpg">Øyvind Holmstad</a> (CC BY-SA 4.0), Wikimedia Commons.
      </p>
    </>
  );
}
