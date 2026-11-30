import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { PREVIEW_CATEGORIES, PREVIEW_PRODUCTS, PREVIEW_STORES } from "./preview-data";
import type { ProductCardData } from "@/components/product-card";
import type { Banner, Category, CategorySlug, Product, Review, Store } from "@/types/db";
import { cleanSearchTerm } from "./search";

const CARD_SELECT =
  "id, name, slug, price, unit, stock, images, origin_district, harvest_date, created_at, stores!inner(name, slug, status), categories!inner(slug), product_ratings(rating_avg, rating_count)";

type CardRow = Pick<Product, "id" | "name" | "slug" | "price" | "unit" | "stock" | "images" | "origin_district" | "harvest_date" | "created_at"> & {
  stores: { name: string; slug: string; status: string };
  categories: { slug: CategorySlug };
  product_ratings?: { rating_avg: number | string; rating_count: number } | null;
};

export type CatalogItem = ProductCardData & { id: string; category: CategorySlug };

function toCard(r: CardRow): CatalogItem {
  return {
    id: r.id,
    href: `/product/${r.slug}`,
    name: r.name,
    price: Number(r.price),
    unit: r.unit,
    storeName: r.stores.name,
    imageUrl: r.images?.[0] ?? null,
    originDistrict: r.origin_district,
    harvestDate: r.harvest_date,
    inStock: r.stock > 0,
    category: r.categories.slug,
    rating: Number(r.product_ratings?.rating_avg ?? 0),
    ratingCount: r.product_ratings?.rating_count ?? 0,
  };
}

/** Base query with the public visibility rule applied explicitly (RLS enforces it too). */
function publicProducts(supabase: Awaited<ReturnType<typeof createClient>>) {
  return supabase
    .from("products")
    .select(CARD_SELECT)
    .eq("status", "approved")
    .eq("is_active", true)
    .eq("is_hidden_by_admin", false)
    .eq("stores.status", "approved");
}

// ---------- Preview mode (no Supabase keys): sample data so the UI can be explored ----------
async function preview() {
  if (hasSupabaseEnv()) return false;
  await connection(); // keep these renders dynamic, like the real ones
  return true;
}

function previewRows(): CardRow[] {
  return PREVIEW_PRODUCTS.map((p) => {
    const st = PREVIEW_STORES.find((x) => x.id === p.store_id)!;
    return { ...p, stores: { name: st.name, slug: st.slug, status: st.status }, categories: { slug: p.category } };
  });
}

function previewList(f: ProductFilters): CatalogItem[] {
  const term = cleanSearchTerm(f.q).toLowerCase();
  const rows = previewRows().filter(
    (r) =>
      (!f.category || r.categories.slug === f.category) &&
      (!f.storeId || PREVIEW_PRODUCTS.find((p) => p.id === r.id)!.store_id === f.storeId) &&
      (!f.district || r.origin_district === f.district) &&
      (f.min == null || Number.isNaN(f.min) || r.price >= f.min) &&
      (f.max == null || Number.isNaN(f.max) || r.price <= f.max) &&
      (!f.inStock || r.stock > 0) &&
      (!f.excludeId || r.id !== f.excludeId) &&
      (!term || `${r.name} ${r.origin_district ?? ""}`.toLowerCase().includes(term))
  );
  rows.sort((a, b) =>
    f.sort === "price_asc" ? a.price - b.price : f.sort === "price_desc" ? b.price - a.price : b.created_at.localeCompare(a.created_at)
  );
  return rows.slice(0, f.limit ?? 60).map(toCard);
}

export async function getCategories(): Promise<Category[]> {
  if (await preview()) return PREVIEW_CATEGORIES;
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return (data ?? []) as Category[];
}

export async function getCategory(slug: CategorySlug): Promise<Category | null> {
  if (await preview()) return PREVIEW_CATEGORIES.find((c) => c.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").eq("slug", slug).maybeSingle();
  return (data as Category | null) ?? null;
}

export type ProductFilters = {
  category?: CategorySlug;
  storeId?: string;
  district?: string;
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: "newest" | "price_asc" | "price_desc";
  q?: string;
  limit?: number;
  excludeId?: string;
};

export async function listProducts(f: ProductFilters = {}): Promise<CatalogItem[]> {
  if (await preview()) return previewList(f);
  let q = publicProducts(await createClient());
  if (f.category) q = q.eq("categories.slug", f.category);
  if (f.storeId) q = q.eq("store_id", f.storeId);
  if (f.district) q = q.eq("origin_district", f.district);
  if (f.min != null && !Number.isNaN(f.min)) q = q.gte("price", f.min);
  if (f.max != null && !Number.isNaN(f.max)) q = q.lte("price", f.max);
  if (f.inStock) q = q.gt("stock", 0);
  if (f.excludeId) q = q.neq("id", f.excludeId);
  const term = cleanSearchTerm(f.q);
  if (term) q = q.or(`name.ilike.%${term}%,description.ilike.%${term}%,origin_district.ilike.%${term}%`);

  if (f.sort === "price_asc") q = q.order("price", { ascending: true });
  else if (f.sort === "price_desc") q = q.order("price", { ascending: false });
  else q = q.order("created_at", { ascending: false });

  const { data } = await q.limit(f.limit ?? 60);
  return ((data ?? []) as unknown as CardRow[]).map(toCard);
}

/** Districts that actually have products in a category (for the filter list). */
export type ProductDetail = Product & {
  stores: Pick<Store, "id" | "name" | "slug" | "district" | "logo_url" | "description" | "status">;
  categories: Pick<Category, "slug" | "name">;
  product_ratings?: { rating_avg: number | string; rating_count: number } | null;
};

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  if (await preview()) {
    const p = PREVIEW_PRODUCTS.find((x) => x.slug === slug);
    if (!p) return null;
    const st = PREVIEW_STORES.find((x) => x.id === p.store_id)!;
    const cat = PREVIEW_CATEGORIES.find((c) => c.slug === p.category)!;
    return { ...p, stores: st, categories: { slug: cat.slug, name: cat.name } };
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, stores!inner(id, name, slug, district, logo_url, description, status), categories!inner(slug, name), product_ratings(rating_avg, rating_count)")
    .eq("slug", slug)
    .eq("status", "approved")
    .eq("is_active", true)
    .eq("is_hidden_by_admin", false)
    .eq("stores.status", "approved")
    .maybeSingle();
  if (!data) return null;
  const p = data as unknown as ProductDetail;
  return { ...p, price: Number(p.price) };
}

/** A product's reviews, newest first, plus the signed-in customer's own review and whether they may write one. */
export async function getReviews(productId: string, userId: string | null) {
  if (await preview()) return { reviews: [] as Review[], mine: null, canReview: false };
  const supabase = await createClient();
  const [{ data }, received] = await Promise.all([
    supabase.from("reviews").select("*").eq("product_id", productId).order("created_at", { ascending: false }).limit(50),
    userId ? supabase.rpc("has_received", { p_product: productId }) : Promise.resolve({ data: false }),
  ]);
  const reviews = (data ?? []) as Review[];
  const mine = userId ? (reviews.find((r) => r.customer_id === userId) ?? null) : null;
  return { reviews, mine, canReview: Boolean(received.data) };
}

/** The homepage banners the admin has switched on, in their order. */
export async function getBanners(): Promise<Banner[]> {
  if (await preview()) return [];
  const supabase = await createClient();
  const { data } = await supabase.from("banners").select("*").eq("is_active", true).order("sort_order").order("created_at");
  return (data ?? []) as Banner[];
}

/** Approved stores, for the "Seller" filter. */
export async function listSellers(): Promise<{ id: string; name: string }[]> {
  if (await preview()) return PREVIEW_STORES.map((s) => ({ id: s.id, name: s.name }));
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("id, name").eq("status", "approved").order("name");
  return data ?? [];
}

export async function getPublicStore(slug: string): Promise<Store | null> {
  if (await preview()) return PREVIEW_STORES.find((s) => s.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("*").eq("slug", slug).eq("status", "approved").maybeSingle();
  return (data as Store | null) ?? null;
}
