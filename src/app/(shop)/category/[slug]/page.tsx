import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategory, listProducts, listSellers } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { FilterArea } from "@/features/catalog/filters";
import { Skeleton } from "@/components/ui/skeleton";
import { DISTRICTS, categoryFromUrl } from "@/config/constants";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/db";
import { SplitWords } from "@/components/split-words";

type SP = { seller?: string; district?: string; min?: string; max?: string; stock?: string; sort?: string };

const isUuid = (v?: string) => Boolean(v && /^[0-9a-f-]{36}$/i.test(v));

const COPY: Record<CategorySlug, { kicker: string; title: string }> = {
  handicraft: { kicker: "Handicraft", title: "Made slowly, by hand" },
  gi_product: { kicker: "GI Product", title: "Protected by place" },
  fresh_farm: { kicker: "Fresh Farm", title: "From field to door" },
};

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryFromUrl(slug);
  if (!cat) return {};
  return {
    title: COPY[cat].kicker,
    description: `${COPY[cat].kicker} from Bangladesh on ${siteConfig.name}: ${COPY[cat].title.toLowerCase()}.`,
  };
}

async function Header({ slug }: { slug: CategorySlug }) {
  const category = await getCategory(slug);
  if (!category) notFound();
  const dark = slug === "gi_product";
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:items-end">
      <div>
        <h1 className="text-5xl leading-[1.05] md:text-7xl">
          <SplitWords text={COPY[slug].title} />
        </h1>
        <p className={cn("enter mt-5 max-w-xl text-lg", dark ? "text-paper/75" : "text-ink-soft")} style={{ "--i": 4 } as React.CSSProperties}>{category.description}</p>
      </div>
      {category.banner_image_url && (
        <div className={cn("enter relative aspect-[4/3] overflow-hidden rounded-md border", dark ? "border-paper/15" : "border-line-strong")} style={{ "--i": 3 } as React.CSSProperties}>
          <Image src={category.banner_image_url} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
    </div>
  );
}

async function Results({ slug, searchParams }: { slug: CategorySlug; searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [items, sellers] = await Promise.all([
    listProducts({
      category: slug,
      storeId: isUuid(sp.seller) ? sp.seller : undefined,
      district: sp.district,
    min: sp.min ? Number(sp.min) : undefined,
    max: sp.max ? Number(sp.max) : undefined,
    inStock: sp.stock === "1",
      sort: sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "newest",
    }),
    listSellers(),
  ]);
  const filtered = Boolean(sp.seller || sp.district || sp.min || sp.max || sp.stock);
  return (
    <FilterArea districts={[...DISTRICTS]} sellers={sellers} dark={slug === "gi_product"}>
      <p className="mb-6 text-sm opacity-75" aria-live="polite">{items.length} product{items.length === 1 ? "" : "s"}</p>
      <ProductGrid
        items={items}
        category={slug}
        emptyTitle={filtered ? "Nothing matches these filters" : "No products yet"}
        emptyText={filtered ? "Try another seller or district, or a wider price range." : "Vendors are adding products to this category. Check back soon."}
        emptyAction={!filtered ? <Link href="/shop" className="font-medium underline underline-offset-4">Browse other categories</Link> : undefined}
      />
    </FilterArea>
  );
}

async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug: raw } = await params;
  const slug = categoryFromUrl(raw);
  if (!slug) notFound();
  const dark = slug === "gi_product";

  return (
    <div className={cn(dark && "surface-ink bg-ink text-paper", slug === "fresh_farm" && "pb-8")}>
      <div className="wrap py-12 md:py-16">
        <Suspense fallback={<Skeleton className={cn("h-48 w-full", dark && "bg-paper/10")} />}>
          <Header slug={slug} />
        </Suspense>
        <div className="mt-12">
          <Suspense fallback={<ProductGridSkeleton dark={dark} />}>
            <Results slug={slug} searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default function Page(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense fallback={<div className="wrap py-16"><ProductGridSkeleton /></div>}>
      <CategoryPage params={props.params} searchParams={props.searchParams as Promise<SP>} />
    </Suspense>
  );
}
