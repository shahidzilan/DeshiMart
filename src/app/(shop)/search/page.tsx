import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { cleanSearchTerm } from "@/features/catalog/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

async function Results({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const term = cleanSearchTerm(q);
  const items = term.length >= 2 ? await listProducts({ q: term, limit: 60 }) : [];
  return (
    <>
      <h1 className="text-4xl md:text-5xl">{term ? <>Results for &ldquo;{term}&rdquo;</> : "Search"}</h1>
      <p className="mt-2 mb-10 text-ink-soft">
        {term.length >= 2 ? `${items.length} product${items.length === 1 ? "" : "s"} across all categories` : "Type at least two letters in the search bar."}
      </p>
      <ProductGrid
        items={items}
        emptyTitle="No matches"
        emptyText="Try a different word, a district name like Rajshahi, or browse a category."
        emptyAction={<Link href="/shop" className="font-medium underline underline-offset-4">Browse categories</Link>}
      />
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8">
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={props.searchParams as Promise<{ q?: string }>} />
      </Suspense>
    </div>
  );
}
