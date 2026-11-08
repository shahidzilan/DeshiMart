import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { ProductCardData } from "@/components/product-card";
import type { Category, CategorySlug, Product, Store } from "@/types/db";
import { cleanSearchTerm } from "./search";

const CARD_SELECT =
  "id, name, slug, price, unit, stock, images, origin_district, harvest_date, created_at, stores!inner(name, slug, status), categories!inner(slug)";

type CardRow = Pick<Product, "id" | "name" | "slug" | "price" | "unit" | "stock" | "images" | "origin_district" | "harvest_date" | "created_at"> & {
  stores: { name: string; slug: string; status: string };
  categories: { slug: CategorySlug };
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

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return (data ?? []) as Category[];
}

export async function getCategory(slug: CategorySlug): Promise<Category | null> {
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
export async function districtsFor(category: CategorySlug): Promise<string[]> {
  const q = publicProducts(await createClient());
  const { data } = await q.eq("categories.slug", category).not("origin_district", "is", null).limit(1000);
  const set = new Set(((data ?? []) as unknown as CardRow[]).map((r) => r.origin_district!).filter(Boolean));
  return [...set].sort();
}

export type ProductDetail = Product & {
  stores: Pick<Store, "id" | "name" | "slug" | "district" | "logo_url" | "description" | "status">;
  categories: Pick<Category, "slug" | "name">;
};

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, stores!inner(id, name, slug, district, logo_url, description, status), categories!inner(slug, name)")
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

export async function getPublicStore(slug: string): Promise<Store | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("*").eq("slug", slug).eq("status", "approved").maybeSingle();
  return (data as Store | null) ?? null;
}
