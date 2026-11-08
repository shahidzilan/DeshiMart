import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ArrowRight, Gem, Landmark, Sprout } from "lucide-react";
import { getCategories, listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryUrlSlug } from "@/config/constants";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop Bangladeshi handicrafts, GI products and fresh farm goods from approved vendors.",
};

const ICONS: Record<CategorySlug, typeof Gem> = { handicraft: Gem, gi_product: Landmark, fresh_farm: Sprout };

async function CategoryCards() {
  const categories = await getCategories();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {categories.map((c) => {
        const Icon = ICONS[c.slug];
        const dark = c.slug === "gi_product";
        return (
          <Link
            key={c.id}
            href={`/category/${categoryUrlSlug(c.slug)}`}
            className={cn(
              "group flex min-h-80 flex-col overflow-hidden rounded-md border transition-colors duration-150",
              dark
                ? "surface-ink border-ink bg-ink text-paper hover:border-forest hover:bg-forest"
                : c.slug === "fresh_farm"
                  ? "surface-forest border-forest bg-forest text-paper hover:border-ink hover:bg-ink"
                  : "border-ink hover:border-forest hover:text-forest"
            )}
          >
            {c.banner_image_url ? (
              <span className="relative block aspect-[16/10] border-b border-inherit">
                <Image src={c.banner_image_url} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" priority />
              </span>
            ) : null}
            <span className="flex flex-1 flex-col gap-4 p-6">
              <Icon className="mb-6 size-7" aria-hidden />
              <span className="block font-heading text-3xl md:text-4xl">{c.name}</span>
              <span className={cn("block", c.slug === "handicraft" ? "text-ink-soft" : "text-paper/80")}>{c.description}</span>
              <span className="mt-auto inline-flex items-center gap-2 pt-2 font-medium underline-offset-4 group-hover:underline">
                Browse {c.name} <ArrowRight className="size-4" aria-hidden />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

async function Featured({ category }: { category: CategorySlug }) {
  const items = await listProducts({ category, limit: category === "handicraft" ? 3 : 4 });
  return (
    <ProductGrid items={items} category={category} emptyTitle="Coming soon"
      emptyText="Vendors are adding products to this category. Check back shortly." />
  );
}

const SECTIONS: { slug: CategorySlug; title: string; kicker: string }[] = [
  { slug: "handicraft", title: "Made by hand", kicker: "Handicraft" },
  { slug: "gi_product", title: "Only from where it comes from", kicker: "GI Product" },
  { slug: "fresh_farm", title: "Just harvested", kicker: "Fresh Farm" },
];

export default function ShopPage() {
  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-4 pt-12 pb-10 md:px-8 md:pt-20">
        <p className="mb-4 text-sm font-medium tracking-wide text-forest uppercase">Three ways to shop Bangladesh</p>
        <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">Craft, heritage and harvest, direct from the makers.</h1>
        <div className="mt-10">
          <Suspense fallback={<div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-80" />)}</div>}>
            <CategoryCards />
          </Suspense>
        </div>
      </section>

      {SECTIONS.map((s) => {
        const dark = s.slug === "gi_product";
        return (
          <section key={s.slug} className={cn(dark ? "surface-ink bg-ink text-paper" : "", "py-14 md:py-20")}>
            <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className={cn("mb-2 text-sm font-medium tracking-wide uppercase", dark ? "text-paper/70" : "text-forest")}>{s.kicker}</p>
                  <h2 className="text-3xl md:text-5xl">{s.title}</h2>
                </div>
                <Link href={`/category/${categoryUrlSlug(s.slug)}`} className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
                  See all <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <Suspense fallback={<ProductGridSkeleton count={4} dark={dark} />}>
                <Featured category={s.slug} />
              </Suspense>
            </div>
          </section>
        );
      })}
    </>
  );
}
