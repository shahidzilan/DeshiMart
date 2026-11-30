// Sample data shown only in PREVIEW MODE (no Supabase keys configured).
// Lets you click through the real shop UI before the database exists.
import type { Category, CategorySlug, Product, Store } from "@/types/db";
import demo from "./demo-catalog.json";

const NOW = new Date();
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString().slice(0, 10);
const created = (n: number) => new Date(NOW.getTime() - n * 3_600_000).toISOString();

export const PREVIEW_CATEGORIES: Category[] = [
  { id: 1, slug: "handicraft", name: "Handicraft", sort_order: 1, banner_image_url: null,
    description: "Nakshi kantha, shital pati, terracotta, jute and brass, made by hand by artisans across Bangladesh." },
  { id: 2, slug: "gi_product", name: "GI Product", sort_order: 2, banner_image_url: null,
    description: "Geographical Indication products of Bangladesh: goods whose quality comes from the place they are made." },
  { id: 3, slug: "fresh_farm", name: "Fresh Farm", sort_order: 3, banner_image_url: null,
    description: "Seasonal fruit, vegetables, eggs, honey and oils, sent straight from the farm." },
];

type DemoStore = (typeof demo.stores)[number];
type DemoProduct = (typeof demo.products)[number] & { min?: number; harvest?: number; photo?: { url: string; credit: string } };

const toStore = (d: DemoStore, i: number): Store => ({
  id: d.key, name: d.name, slug: d.slug, district: d.district, owner_id: d.key, owner_name: d.owner,
  description: d.description, phone: d.phone, address: d.address, logo_url: null, document_url: null,
  status: "approved", rejection_reason: null, suspension_reason: null, approved_by: null,
  approved_at: created(24 * (120 - i)), commission_rate: 0, resubmitted_at: null,
  business_type: "small_business", categories: [], trade_licence: null, social_url: null, years_active: null,
  created_at: created(24 * (130 - i)), updated_at: created(24),
});

export const PREVIEW_STORES: Store[] = demo.stores.map(toStore);

const CATEGORY_ID: Record<CategorySlug, number> = { handicraft: 1, gi_product: 2, fresh_farm: 3 };
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const PREVIEW_PRODUCTS: (Product & { category: CategorySlug })[] = (demo.products as DemoProduct[]).map((p, i) => ({
  id: `p${i + 1}`,
  store_id: p.store,
  category_id: CATEGORY_ID[p.cat as CategorySlug],
  category: p.cat as CategorySlug,
  name: p.name,
  slug: slugify(p.name),
  description: p.photo ? `${p.description}

Photo: ${p.photo.credit} (stand-in until the seller uploads their own).` : p.description,
  price: p.price,
  unit: p.unit as Product["unit"],
  stock: p.stock,
  min_quantity: p.min ?? 1,
  origin_district: p.origin,
  harvest_date: p.harvest != null ? daysAgo(p.harvest) : null,
  gi_certificate: null,
  images: [], // preview mode stays offline-friendly; the real seed copies the photos into Supabase Storage
  status: "approved",
  rejection_reason: null,
  is_active: true,
  is_hidden_by_admin: false,
  created_at: created(i * 7 + 2),
  updated_at: created(i * 7 + 2),
}));
