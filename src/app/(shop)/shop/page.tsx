/*
 * tasteskill 2.5 build: the storefront home.
 * Kind: product (site-kind other): physical goods sold online from approved sellers.
 * Deal: the client's own brand (paper #FFFFFF ground, ink #0A0A0A, forest #1B5E3B accent; Fraunces and
 * DM Sans from DESIGN.md): green and white keep the photographs leading, as a market stall does.
 * Hero: product (film dealt first, dealt again: there is no film). Nav: nav-cards (words only for now).
 * Footer: footer-dark. Close: close-type. Rhythm: dark-band (the GI section). Buttons: arrow.
 * Mark: the client's own wordmark. Moment: word-highlight (the statement on who packs each parcel).
 * Screens at 1440x900: hero 1, categories 1, handicraft 1, gi 1, fresh-farm 1, parcels 1, closing 1.
 * Motion: hero entrance (the name arrives, then what to do); word-highlight in #parcels (the one
 * promise read word by word); hover (every link answers).
 */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight, MapPin } from "lucide-react";
import { listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SplitWords } from "@/components/split-words";
import { MomentSection } from "@/components/moment-section";
import { formatPricePerUnit } from "@/lib/format";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = {
  title: "Handicraft and farm food from Bangladesh",
  description: "Nakshi kantha, jamdani, Bogura doi and mangoes from approved sellers, with cash on delivery anywhere in Bangladesh.",
};

/* Stand-in photographs (Wikimedia Commons) until sellers supply their own. Credited on /credits. */
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const PHOTOS = {
  kantha: {
    src: "/images/photos/nakshi-kantha.jpg",
    alt: "A whole nakshi kantha quilt stitched with elephants, horses, flowers and a sun medallion in pink, blue and orange thread",
    position: "50% 52%",
  },
  loom: {
    src: `${COMMONS}/4/4b/Hands_and_threads.jpg/1920px-Hands_and_threads.jpg`,
    alt: "Weathered hands drawing taut red threads across the fingers at a loom",
    position: "60% 50%",
  },
  saree: {
    src: `${COMMONS}/b/b0/Jamdani_Saree_2014.jpg/1280px-Jamdani_Saree_2014.jpg`,
    alt: "A folded jamdani saree with fine woven motifs",
    position: "50% 50%",
  },
  hive: {
    src: `${COMMONS}/2/2e/Honey_comb_frame_2017.jpg/1920px-Honey_comb_frame_2017.jpg`,
    alt: "Hands holding up a wooden hive frame covered with honeybees",
    position: "45% 50%",
  },
  jamdaniLoom: {
    src: "/images/photos/jamdani-loom.jpg",
    alt: "A weaver's hands working gold motifs into a jamdani on a wooden loom",
    position: "60% 78%",
  },
};

const CATEGORIES: { slug: CategorySlug; href: string; name: string; line: string; photo: (typeof PHOTOS)["loom"] }[] = [
  { slug: "handicraft", href: "/category/handicraft", name: "Handicraft", line: "Kantha, shital pati, terracotta and brass", photo: PHOTOS.loom },
  { slug: "gi_product", href: "/category/gi-product", name: "GI products", line: "Jamdani, Bogura doi and Kalijira rice", photo: PHOTOS.saree },
  { slug: "fresh_farm", href: "/category/fresh-farm", name: "Fresh farm", line: "Mangoes, honey, eggs and mustard oil", photo: PHOTOS.hive },
];

/* Product rows, one screen each: handicraft (tall 4:5 cards) two on a phone and a tablet, four on a desktop;
   fresh farm (square cards) two on a phone, six in two rows on a tablet, four on a desktop. */
const ROWS: Record<"handicraft" | "fresh_farm", { limit: number; grid: string }> = {
  handicraft: {
    limit: 4,
    grid: "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-4 max-lg:[&>*:nth-child(n+3)]:hidden",
  },
  fresh_farm: {
    limit: 6,
    grid: "grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 max-sm:[&>*:nth-child(n+3)]:hidden lg:[&>*:nth-child(n+5)]:hidden",
  },
};

async function Featured({ category }: { category: "handicraft" | "fresh_farm" }) {
  const items = await listProducts({ category, limit: ROWS[category].limit });
  return (
    <ProductGrid
      items={items}
      category={category}
      gridClassName={ROWS[category].grid}
      emptyTitle="Coming soon"
      emptyText="Sellers are adding products to this category. Check back shortly."
    />
  );
}

/* GI products as an index: the place is the point, so it gets its own column. */
async function GiIndex() {
  const items = await listProducts({ category: "gi_product", limit: 5 });
  if (items.length === 0) {
    return <p className="text-lg text-paper/80">Sellers are adding GI products. Check back shortly.</p>;
  }
  return (
    <ul className="border-t border-paper/30">
      {items.map((p, i) => (
        <li key={p.id} className={i >= 2 ? "max-sm:hidden" : undefined}>
          <Link href={p.href} className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b border-paper/20 py-4">
            <span className="min-w-0">
              <span className="draw-line font-heading text-2xl leading-tight">{p.name}</span>
              <span className="mt-1 flex items-center gap-1 text-sm text-paper/80">
                <MapPin className="size-3.5" aria-hidden />
                {p.originDistrict}
              </span>
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatPricePerUnit(p.price, p.unit)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function HeadLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group inline-flex h-11 items-center gap-2 font-medium">
      <span className="draw-line">{children}</span>
      <ArrowRight className="nudge-right size-4" aria-hidden />
    </Link>
  );
}

export default function ShopPage() {
  return (
    <>
      {/* Hero: product. The head row, then the quilt edge to edge down to the fold. */}
      <section className="hero hero--product" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero-text">
          <div className="hero__head">
            <h1 id="hero-h" className="text-balance">
              <SplitWords text="Handicraft and farm food from Bangladesh" />
            </h1>
            <p className="hero__lead enter" style={{ "--i": 0 } as React.CSSProperties}>
              Nakshi kantha, jamdani, Bogura doi and mangoes, sold by the people who make and grow them. Cash on delivery anywhere in Bangladesh.
            </p>
            <div className="btn-row enter" style={{ "--i": 1 } as React.CSSProperties}>
              <Button asChild size="lg">
                <Link href="#categories">
                  Shop by category
                  <ArrowRight className="nudge-right" aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/signup?role=vendor">Open a store</Link>
              </Button>
            </div>
          </div>
          <div className="hero__stage">
            <Image
              src={PHOTOS.kantha.src}
              alt={PHOTOS.kantha.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: PHOTOS.kantha.position }}
            />
          </div>
          </div>
        </div>
      </section>

      {/* Categories: trio of linked cards, each with its own photograph. */}
      <section id="categories" className="tile" aria-labelledby="categories-h">
        <div className="wrap">
          <h2 id="categories-h">Shop by category</h2>
          <nav aria-label="Categories" className="mt-12 grid gap-4 sm:gap-6 lg:grid-cols-3 max-sm:mt-8">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={c.href} className="card-link group grid grid-cols-2 items-center gap-3 sm:gap-6 lg:block">
                <div className="card-frame zoom relative aspect-[4/3] overflow-hidden rounded-md border border-line-strong sm:aspect-[3/2] lg:aspect-square">
                  <Image
                    src={c.photo.src}
                    alt={c.photo.alt}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: c.photo.position }}
                  />
                </div>
                <div className="lg:mt-4">
                  <h3 className="font-heading text-2xl leading-tight md:text-[1.75rem]">
                    <span className="draw-line">{c.name}</span>
                  </h3>
                  <p className="mt-1 text-ink-soft">{c.line}</p>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Handicraft: head row, then one row of products. */}
      <section id="handicraft" className="tile" aria-labelledby="handicraft-h">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <h2 id="handicraft-h">Handicraft from Bangladeshi artisans</h2>
              <p className="mt-4 max-w-[48ch] text-lead text-ink-soft">Kantha, shital pati, terracotta and jute, each piece finished by hand.</p>
            </div>
            <HeadLink href="/category/handicraft">Shop all handicraft</HeadLink>
          </div>
          <div className="mt-12 max-sm:mt-8">
            <Suspense fallback={<ProductGridSkeleton count={4} />}>
              <Featured category="handicraft" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* GI products: the dark band. Text and the index left, the loom right. */}
      <section id="gi" className="tile surface-ink bg-ink text-paper" aria-labelledby="gi-h">
        <div className="wrap">
          <h2 id="gi-h">GI products from their home districts</h2>
          <p className="mt-4 max-w-[48ch] text-lead text-paper/80 max-sm:hidden">
            Geographical Indication goods, each tied by law to the district that made it famous.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-12 sm:gap-6 max-sm:mt-8">
            <div className="sm:col-span-6">
              <Suspense fallback={<Skeleton className="h-72 w-full bg-paper/10" />}>
                <GiIndex />
              </Suspense>
              <div className="mt-4">
                <HeadLink href="/category/gi-product">Shop all GI products</HeadLink>
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-md sm:col-span-6 sm:col-start-7 sm:max-lg:aspect-[3/4]">
              <Image
                src={PHOTOS.jamdaniLoom.src}
                alt={PHOTOS.jamdaniLoom.alt}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover"
                style={{ objectPosition: PHOTOS.jamdaniLoom.position }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Fresh farm: head row, then one row of products. */}
      <section id="fresh-farm" className="tile" aria-labelledby="fresh-farm-h">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div>
              <h2 id="fresh-farm-h">Fruit, honey and eggs from the farm</h2>
              <p className="mt-4 max-w-[48ch] text-lead text-ink-soft">Each listing shows the day it was picked or made.</p>
            </div>
            <HeadLink href="/category/fresh-farm">Shop all fresh farm</HeadLink>
          </div>
          <div className="mt-12 max-sm:mt-8">
            <Suspense fallback={<ProductGridSkeleton count={4} />}>
              <Featured category="fresh_farm" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* The statement moment: the one promise, read word by word as it crosses the screen. */}
      <MomentSection moment="word-highlight" id="parcels" className="tile" aria-labelledby="parcels-h">
        <div className="wrap">
          <h2 id="parcels-h">Where each parcel comes from</h2>
          <p className="mo-wh__text mt-12 max-sm:mt-8">
            Before a store opens here, our team reads its application and <strong>checks its proof</strong>. Each parcel is then packed by that seller and sent from their own district.
          </p>
          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 max-sm:mt-10">
            <div>
              <dt className="font-heading text-xl">Cash on delivery</dt>
              <dd className="mt-1 text-ink-soft">Pay the courier when the parcel is in your hands.</dd>
            </div>
            <div>
              <dt className="font-heading text-xl">One cart, several parcels</dt>
              <dd className="mt-1 text-ink-soft">Each store sends its own items, so an order can arrive in parts.</dd>
            </div>
            <div className="max-sm:hidden">
              <dt className="font-heading text-xl">Cancel while it is pending</dt>
              <dd className="mt-1 text-ink-soft">Change your mind before the seller confirms, and nothing is owed.</dd>
            </div>
          </dl>
        </div>
      </MomentSection>
    </>
  );
}
