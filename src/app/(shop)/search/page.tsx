import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listProducts, listSellers } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { FilterArea } from "@/features/catalog/filters";
import { cleanSearchTerm } from "@/features/catalog/search";
import { HeaderSearch } from "@/components/header-search";
import { CATEGORY_LABEL, CATEGORY_SLUGS, DISTRICTS } from "@/config/constants";
import type { CategorySlug } from "@/types/db";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

type SP = { q?: string; category?: string; seller?: string; district?: string; min?: string; max?: string; stock?: string; sort?: string };

const CATEGORIES = CATEGORY_SLUGS.map((c) => ({ value: c, label: CATEGORY_LABEL[c] }));

async function Results({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const term = cleanSearchTerm(sp.q);
  const category = (CATEGORY_SLUGS as readonly string[]).includes(sp.category ?? "") ? (sp.category as CategorySlug) : undefined;
  const seller = sp.seller && /^[0-9a-f-]{36}$/i.test(sp.seller) ? sp.seller : undefined;
  const filtered = Boolean(category || seller || sp.district || sp.min || sp.max || sp.stock);
  const searching = term.length >= 2 || filtered;
  const [items, sellers] = await Promise.all([
    searching
      ? listProducts({
          q: term.length >= 2 ? term : undefined,
          category,
          storeId: seller,
          district: sp.district,
          min: sp.min ? Number(sp.min) : undefined,
          max: sp.max ? Number(sp.max) : undefined,
          inStock: sp.stock === "1",
          sort: sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "newest",
          limit: 60,
        })
      : Promise.resolve([]),
    listSellers(),
  ]);
  return (
    <>
      <h1 className="text-4xl md:text-5xl">{term ? <>Results for &ldquo;{term}&rdquo;</> : "Search"}</h1>
      <HeaderSearch key={term} initial={term} showLabel autoFocus={!term && !filtered} className="mt-6 mb-8 max-w-xl" />
      <FilterArea districts={[...DISTRICTS]} sellers={sellers} categories={CATEGORIES}>
        <p className="mb-6 text-sm text-ink-soft" aria-live="polite">
          {searching ? `${items.length} product${items.length === 1 ? "" : "s"}` : "Type at least two letters, such as kantha, mango or a district, or pick a filter."}
        </p>
        {searching && (
          <ProductGrid
            items={items}
            emptyTitle="No matches"
            emptyText="Try a different word, another seller or district, or browse a category."
            emptyAction={<Link href="/#categories" className="font-medium underline underline-offset-4">Browse categories</Link>}
          />
        )}
      </FilterArea>
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="wrap py-12">
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={props.searchParams as Promise<SP>} />
      </Suspense>
    </div>
  );
}
