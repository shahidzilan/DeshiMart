import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MapPin, ShieldCheck, Store as StoreIcon } from "lucide-react";
import { getPublicStore, listProducts } from "@/features/catalog/queries";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata({ params }: PageProps<"/store/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const store = await getPublicStore(slug);
  if (!store) return { title: "Store not found" };
  return { title: store.name, description: store.description.slice(0, 155) };
}

async function StoreProducts({ storeId }: { storeId: string }) {
  const items = await listProducts({ storeId, limit: 120 });
  return <ProductGrid items={items} emptyTitle="No products yet" emptyText="This store hasn't listed anything yet. Check back soon." />;
}

async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await getPublicStore(slug);
  if (!store) notFound();
  const since = new Date(store.approved_at ?? store.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-16">
      <header className="mb-12 grid gap-6 border-b border-line-strong pb-10 md:grid-cols-[auto_1fr] md:items-end">
        <span className="relative flex size-24 items-center justify-center overflow-hidden rounded-md border border-ink md:size-32">
          {store.logo_url ? (
            <Image src={store.logo_url} alt={`${store.name} logo`} fill priority sizes="128px" className="object-cover" />
          ) : (
            <StoreIcon className="size-8" aria-hidden />
          )}
        </span>
        <div>
          <h1 className="text-4xl md:text-6xl">{store.name}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span className="flex items-center gap-1"><MapPin className="size-4" aria-hidden /> {store.district}</span>
            <span className="flex items-center gap-1 text-forest"><ShieldCheck className="size-4" aria-hidden /> Verified vendor since {since}</span>
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">{store.description}</p>
        </div>
      </header>
      <Suspense fallback={<ProductGridSkeleton />}>
        <StoreProducts storeId={store.id} />
      </Suspense>
    </div>
  );
}

export default function Page(props: PageProps<"/store/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl space-y-6 px-4 py-16 md:px-8"><Skeleton className="h-32 w-full" /><ProductGridSkeleton /></div>}>
      <StorePage params={props.params} />
    </Suspense>
  );
}
