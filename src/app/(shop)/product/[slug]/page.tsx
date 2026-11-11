import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowRight, Leaf, MapPin, Store, Truck } from "lucide-react";
import { getProduct, listProducts } from "@/features/catalog/queries";
import { ProductGallery } from "@/features/catalog/product-gallery";
import { ProductGrid, ProductGridSkeleton } from "@/features/catalog/product-grid";
import { AddToCart } from "@/features/cart/add-to-cart";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryUrlSlug } from "@/config/constants";
import { formatBDT, harvestLabel, UNIT_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 155),
    openGraph: { title: p.name, description: p.description.slice(0, 155), images: p.images[0] ? [p.images[0]] : [] },
  };
}

async function MoreFromStore({ storeId, excludeId, storeSlug, storeName }: { storeId: string; excludeId: string; storeSlug: string; storeName: string }) {
  const items = await listProducts({ storeId, excludeId, limit: 4 });
  if (items.length === 0) return null;
  return (
    <section className="border-t border-line-strong py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-3xl">More from {storeName}</h2>
        <Link href={`/store/${storeSlug}`} className="inline-flex items-center gap-2 font-medium hover:underline">
          Visit store <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <ProductGrid items={items} />
    </section>
  );
}

async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const cat = p.categories.slug;
  const dark = cat === "gi_product";
  const store = p.stores;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images,
    offers: {
      "@type": "Offer",
      price: p.price,
      priceCurrency: "BDT",
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: store.name },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className={cn(dark && "surface-ink bg-ink text-paper")}>
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 md:grid-cols-2 md:px-8 md:py-14">
          <ProductGallery images={p.images} name={p.name} dark={dark} slug={p.slug} />

          <div className="enter space-y-6" style={{ "--i": 1 } as React.CSSProperties}>
            <nav aria-label="Breadcrumb" className="text-sm opacity-75">
              <Link href="/shop" className="hover:underline">Shop</Link>
              <span className="mx-2" aria-hidden>/</span>
              <Link href={`/category/${categoryUrlSlug(cat)}`} className="hover:underline">{p.categories.name}</Link>
            </nav>

            <div className="space-y-3">
              {dark && p.origin_district && (
                <p className="flex items-center gap-1.5 text-sm text-paper/75">
                  <MapPin className="size-4" aria-hidden /> Origin: {p.origin_district}
                </p>
              )}
              <h1 className="text-4xl leading-tight md:text-5xl">{p.name}</h1>
              <p className="font-heading text-3xl tabular-nums">
                {formatBDT(p.price)} <span className="font-sans text-base opacity-75">per {UNIT_LABELS[p.unit]}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {cat === "fresh_farm" && p.harvest_date && (
                  <Badge><Leaf aria-hidden /> {harvestLabel(p.harvest_date)}</Badge>
                )}
                {!dark && p.origin_district && (
                  <Badge variant="outline"><MapPin aria-hidden /> From {p.origin_district}</Badge>
                )}
              </div>
            </div>

            <AddToCart
              productId={p.id}
              name={p.name}
              price={p.price}
              stock={p.stock}
              minQuantity={p.min_quantity}
              dark={dark}
              meta={{
                slug: p.slug, price: p.price, unit: p.unit, image: p.images[0] ?? null, stock: p.stock,
                minQuantity: p.min_quantity, storeId: store.id, storeName: store.name, storeSlug: store.slug,
              }}
            />

            <p className="flex items-center gap-2 text-sm opacity-75">
              <Truck className="size-4" aria-hidden /> Cash on delivery. Shipped by the vendor from {store.district}.
            </p>

            <div className={cn("border-t pt-6", dark ? "border-paper/15" : "border-line-strong")}>
              <h2 className="mb-3 text-xl">About this product</h2>
              <div className="space-y-3 leading-relaxed whitespace-pre-line opacity-90">{p.description}</div>
            </div>

            <Link
              href={`/store/${store.slug}`}
              className={cn("flex items-center gap-4 rounded-md border p-4 transition-colors duration-150",
                dark ? "border-paper/20 hover:border-paper" : "border-line-strong hover:border-ink")}
            >
              <span className={cn("relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md border", dark ? "border-paper/20" : "border-line-strong")}>
                {store.logo_url ? <Image src={store.logo_url} alt="" fill sizes="56px" className="object-cover" /> : <Store className="size-5" aria-hidden />}
              </span>
              <span className="min-w-0">
                <span className="block text-xs opacity-75">Sold by</span>
                <span className="block font-heading text-xl">{store.name}</span>
                <span className="block text-sm opacity-75">{store.district}</span>
              </span>
              <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <Suspense fallback={<div className="py-14"><ProductGridSkeleton count={4} /></div>}>
          <MoreFromStore storeId={store.id} excludeId={p.id} storeSlug={store.slug} storeName={store.name} />
        </Suspense>
      </div>
    </>
  );
}

export default function Page(props: PageProps<"/product/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2 md:px-8">
          <Skeleton className="aspect-square" />
          <div className="space-y-4"><Skeleton className="h-12 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-40" /></div>
        </div>
      }
    >
      <ProductPage params={props.params} />
    </Suspense>
  );
}
