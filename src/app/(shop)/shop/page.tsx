/*
 * The store's home page ("/" and "/shop"), laid out like the client's wireframe (Deshimart report,
 * figure 4.8): the promotional banner slider, Shop by category, Featured products, then a row per
 * category and how an order works. Brand per DESIGN.md (ink, forest, paper; Fraunces and DM Sans).
 */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { MomentSection } from "@/components/moment-section";
import { PromoSlider, type PromoSlide } from "@/components/promo-slider";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name}: handicraft, GI products and farm food from Bangladesh` },
  description: "Nakshi kantha, jamdani, Bogura doi and mangoes from approved sellers, with cash on delivery anywhere in Bangladesh.",
};

/* Stand-in photographs (Wikimedia Commons) until sellers supply their own. Credited on /credits. */
const COMMONS = "https://upload.wikimedia.org/wikipedia/commons/thumb";

const SLIDES: PromoSlide[] = [
  {
    title: "Handicraft, GI products and farm food from Bangladesh",
    text: "Sold by the people who make and grow them. Cash on delivery anywhere in Bangladesh.",
    cta: { label: "Start shopping", href: "#featured" },
    image: { src: `${COMMONS}/4/4b/Hands_and_threads.jpg/1920px-Hands_and_threads.jpg`, alt: "Weathered hands drawing taut red threads at a loom" },
    tone: "ink",
  },
  {
    title: "Fresh from the farm",
    text: "Mangoes, honey, eggs and vegetables, each listed with the day it was picked.",
    cta: { label: "Shop fresh farm", href: "/category/fresh-farm" },
    image: { src: `${COMMONS}/2/2f/A_%27Himsagar%27_mango.jpg/1280px-A_%27Himsagar%27_mango.jpg`, alt: "A ripe Himsagar mango" },
    tone: "forest",
  },
  {
    title: `Sell on ${siteConfig.name}`,
    text: "Farmers, artisans and GI producers: open your own store and take orders from across Bangladesh.",
    cta: { label: "Join as a vendor", href: "/signup?role=vendor" },
    image: { src: `${COMMONS}/5/50/Sheetal_Pati_Sunamganj.jpg/1280px-Sheetal_Pati_Sunamganj.jpg`, alt: "A woven shital pati mat with bird and boat patterns" },
    tone: "ink",
  },
];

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

const GRID = "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4";

async function Products({ category, limit }: { category?: CategorySlug; limit: number }) {
  const items = await listProducts({ category, limit });
  return (
    <ProductGrid
      items={items}
      category={category}
      gridClassName={GRID}
      emptyTitle="Coming soon"
      emptyText="Sellers are adding products. Check back shortly."
    />
  );
}

/* A section's head row: the heading and line, with its "Shop all" link on the right. */
function SectionHead({ id, title, line, href, cta, dark }: { id: string; title: string; line?: string; href?: string; cta?: string; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 id={id}>{title}</h2>
        {line && <p className={cn("mt-3 max-w-[52ch] text-lead", dark ? "text-paper/80" : "text-ink-soft")}>{line}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex h-11 items-center gap-2 font-medium">
          <span className="draw-line">{cta}</span>
          <ArrowRight className="nudge-right size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

function CategoryRow({ slug, title, line, dark }: { slug: CategorySlug; title: string; line: string; dark?: boolean }) {
  const c = CATEGORIES.find((x) => x.slug === slug)!;
  return (
    <section id={c.href.split("/").pop()} className={cn("tile", dark && "surface-ink bg-ink text-paper")} aria-labelledby={`${slug}-h`}>
      <div className="wrap">
        <SectionHead id={`${slug}-h`} title={title} line={line} href={c.href} cta={`Shop all ${c.name.toLowerCase().replace("gi", "GI")}`} dark={dark} />
        <div className="mt-8">
          <Suspense fallback={<ProductGridSkeleton count={4} dark={dark} />}>
            <Products category={slug} limit={4} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

export default function ShopPage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="wrap">
          <h1 id="hero-h" className="sr-only">
            {siteConfig.name}: handicraft, GI products and farm food from Bangladesh
          </h1>
          <PromoSlider slides={SLIDES} />
        </div>
      </section>

      <section id="categories" className="tile" aria-labelledby="categories-h">
        <div className="wrap">
          <SectionHead id="categories-h" title="Shop by category" />
          <nav aria-label="Shop by category" className="mt-8 grid gap-4 sm:gap-6 lg:grid-cols-3">
            {CATEGORIES.map((c) => (
              <Link key={c.slug} href={c.href} className="card-link group grid grid-cols-2 items-center gap-3 sm:gap-6 lg:block">
                <div className="card-frame zoom relative aspect-[4/3] overflow-hidden rounded-md border border-line-strong sm:aspect-[3/2] lg:aspect-[4/3]">
                  <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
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

      <section id="featured" className="tile border-t border-line" aria-labelledby="featured-h">
        <div className="wrap">
          <SectionHead id="featured-h" title="Featured products" line="New in from sellers across the country." href="/search" cta="Search all products" />
          <div className="mt-8">
            <Suspense fallback={<ProductGridSkeleton count={8} />}>
              <Products limit={8} />
            </Suspense>
          </div>
        </div>
      </section>

      <CategoryRow slug="handicraft" title="Handicraft from Bangladeshi artisans" line="Kantha, shital pati, terracotta and jute, each piece finished by hand." />
      <CategoryRow slug="gi_product" title="GI products from their home districts" line="Geographical Indication goods, each tied by law to the district that made it famous." dark />
      <CategoryRow slug="fresh_farm" title="Fruit, honey and eggs from the farm" line="Each listing shows the day it was picked or made." />

      {/* The statement moment: the one promise, read word by word as it crosses the screen. */}
      <MomentSection moment="word-highlight" id="parcels" className="tile border-t border-line" aria-labelledby="parcels-h">
        <div className="wrap">
          <h2 id="parcels-h">Where each parcel comes from</h2>
          <p className="mo-wh__text mt-8">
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
