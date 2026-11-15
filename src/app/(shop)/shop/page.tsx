/*
 * The store's home page ("/" and "/shop"): the three categories first, then a full product
 * grid for each, then how an order works. Brand per DESIGN.md (ink, forest, paper; Fraunces and
 * DM Sans). From the taste skill it keeps the hero entrance, the hover layer and one moment
 * (word-highlight in #parcels); the one-screen-per-section layout was dropped for a store layout.
 */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { SplitWords } from "@/components/split-words";
import { MomentSection } from "@/components/moment-section";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = {
  title: "Handicraft and farm food from Bangladesh",
  description: "Nakshi kantha, jamdani, Bogura doi and mangoes from approved sellers, with cash on delivery anywhere in Bangladesh.",
};

/* Stand-in photographs (Wikimedia Commons) until sellers supply their own. Credited on /credits. */
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";
const CATEGORIES: { slug: CategorySlug; href: string; name: string; line: string; photo: { src: string; alt: string } }[] = [
  {
    slug: "handicraft",
    href: "/category/handicraft",
    name: "Handicraft",
    line: "Kantha, shital pati, terracotta and brass",
    photo: {
      src: "/images/photos/nakshi-kantha.jpg",
      alt: "A nakshi kantha quilt stitched with elephants, horses, flowers and a sun medallion",
    },
  },
  {
    slug: "gi_product",
    href: "/category/gi-product",
    name: "GI products",
    line: "Jamdani, Bogura doi and Kalijira rice",
    photo: { src: `${COMMONS}/b/b0/Jamdani_Saree_2014.jpg/1280px-Jamdani_Saree_2014.jpg`, alt: "A folded jamdani saree with fine woven motifs" },
  },
  {
    slug: "fresh_farm",
    href: "/category/fresh-farm",
    name: "Fresh farm",
    line: "Mangoes, honey, eggs and mustard oil",
    photo: {
      src: `${COMMONS}/2/2e/Honey_comb_frame_2017.jpg/1920px-Honey_comb_frame_2017.jpg`,
      alt: "Hands holding up a wooden hive frame covered with honeybees",
    },
  },
];

async function Featured({ category }: { category: CategorySlug }) {
  const items = await listProducts({ category, limit: 8 });
  return (
    <ProductGrid
      items={items}
      category={category}
      gridClassName="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4"
      emptyTitle="Coming soon"
      emptyText="Sellers are adding products to this category. Check back shortly."
    />
  );
}

/* One category's section: the head row with its "Shop all" link, then its products. */
function CategorySection({ slug, title, line, dark }: { slug: CategorySlug; title: string; line: string; dark?: boolean }) {
  const c = CATEGORIES.find((x) => x.slug === slug)!;
  return (
    <section id={c.href.split("/").pop()} className={cn("tile", dark && "surface-ink bg-ink text-paper")} aria-labelledby={`${slug}-h`}>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h2 id={`${slug}-h`}>{title}</h2>
            <p className={cn("mt-4 max-w-[48ch] text-lead", dark ? "text-paper/80" : "text-ink-soft")}>{line}</p>
          </div>
          <Link href={c.href} className="group inline-flex h-11 items-center gap-2 font-medium">
            <span className="draw-line">Shop all {c.name.toLowerCase().replace("gi", "GI")}</span>
            <ArrowRight className="nudge-right size-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-10">
          <Suspense fallback={<ProductGridSkeleton count={4} dark={dark} />}>
            <Featured category={slug} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

export default function ShopPage() {
  return (
    <>
      {/* The top: headline and line, then the three categories as photo cards. */}
      <section id="categories" className="hero" data-enter aria-labelledby="hero-h">
        <div className="wrap">
          <div className="hero__head">
            <h1 id="hero-h" className="text-balance">
              <SplitWords text="Handicraft and farm food from Bangladesh" />
            </h1>
            <p className="hero__lead enter" style={{ "--i": 0 } as React.CSSProperties}>
              Nakshi kantha, jamdani, Bogura doi and mangoes, sold by the people who make and grow them. Cash on delivery anywhere in Bangladesh.
            </p>
          </div>
          <nav aria-label="Shop by category" className="enter mt-10 grid gap-4 sm:gap-6 lg:grid-cols-3" style={{ "--i": 1 } as React.CSSProperties}>
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={c.href} className="card-link group grid grid-cols-2 items-center gap-3 sm:gap-6 lg:block">
                <div className="card-frame zoom relative aspect-[4/3] overflow-hidden rounded-md border border-line-strong sm:aspect-[3/2] lg:aspect-[4/3]">
                  <Image src={c.photo.src} alt={c.photo.alt} fill priority sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="lg:mt-4">
                  <h2 className="font-heading text-2xl leading-tight md:text-[1.75rem]">
                    <span className="draw-line">{c.name}</span>
                  </h2>
                  <p className="mt-1 text-ink-soft">{c.line}</p>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <CategorySection slug="handicraft" title="Handicraft from Bangladeshi artisans" line="Kantha, shital pati, terracotta and jute, each piece finished by hand." />
      <CategorySection
        slug="gi_product"
        title="GI products from their home districts"
        line="Geographical Indication goods, each tied by law to the district that made it famous."
        dark
      />
      <CategorySection slug="fresh_farm" title="Fruit, honey and eggs from the farm" line="Each listing shows the day it was picked or made." />

      {/* The statement moment: the one promise, read word by word as it crosses the screen. */}
      <MomentSection moment="word-highlight" id="parcels" className="tile border-t border-line" aria-labelledby="parcels-h">
        <div className="wrap">
          <h2 id="parcels-h">Where each parcel comes from</h2>
          <p className="mo-wh__text mt-10">
            Before a store opens here, our team reads its application and <strong>checks its proof</strong>. Each parcel is then packed by that seller and sent from their own district.
          </p>
          <dl className="mt-12 grid gap-x-6 gap-y-6 sm:grid-cols-3">
            <div>
              <dt className="font-heading text-xl">Cash on delivery</dt>
              <dd className="mt-1 text-ink-soft">Pay the courier when the parcel is in your hands.</dd>
            </div>
            <div>
              <dt className="font-heading text-xl">One cart, several parcels</dt>
              <dd className="mt-1 text-ink-soft">Each store sends its own items, so an order can arrive in parts.</dd>
            </div>
            <div>
              <dt className="font-heading text-xl">Cancel while it is pending</dt>
              <dd className="mt-1 text-ink-soft">Change your mind before the seller confirms, and nothing is owed.</dd>
            </div>
          </dl>
        </div>
      </MomentSection>
    </>
  );
}
