// Sample data shown only in PREVIEW MODE (no Supabase keys configured).
// Lets you click through the real shop UI before the database exists.
import type { Category, CategorySlug, Product, Store } from "@/types/db";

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

const store = (id: string, name: string, slug: string, district: string, owner: string, description: string): Store => ({
  id, name, slug, district, owner_id: id, owner_name: owner, description, phone: "01700000000",
  address: `${district} Sadar`, logo_url: null, document_url: null, status: "approved", rejection_reason: null,
  suspension_reason: null, approved_by: null, approved_at: created(24 * 120), commission_rate: 0, resubmitted_at: null,
  created_at: created(24 * 130), updated_at: created(24),
});

export const PREVIEW_STORES: Store[] = [
  store("s1", "Jamalpur Stitch House", "jamalpur-stitch-house", "Jamalpur", "Rokeya Begum",
    "A cooperative of 30 women embroiderers making nakshi kantha the slow way: layered cotton saris, running stitch and stories drawn from village life."),
  store("s2", "Rupganj Looms", "rupganj-looms", "Narayanganj", "Abdul Karim",
    "Third-generation jamdani weavers from the banks of the Shitalakshya, with GI rice and silk from partner families."),
  store("s3", "Barind Orchards", "barind-orchards", "Rajshahi", "Selina Akter",
    "Family orchard and farm in the Barind tract. We pick to order and ship within a day."),
  store("s4", "Bogura Clay Studio", "bogura-clay-studio", "Bogura", "Paresh Pal",
    "Terracotta made from river clay and fired in a wood kiln, the way our family has done for four generations."),
];

type P = Omit<Product, "status" | "rejection_reason" | "is_active" | "is_hidden_by_admin" | "updated_at" | "created_at" | "images"> & {
  category: CategorySlug;
  ageHours: number;
};

const RAW: P[] = [
  { id: "p1", store_id: "s1", category_id: 1, category: "handicraft", name: "Nakshi kantha bedcover", slug: "nakshi-kantha-bedcover",
    price: 4800, unit: "piece", stock: 6, min_quantity: 1, origin_district: "Jamalpur", harvest_date: null, ageHours: 5,
    description: "Double-bed kantha made from four layers of soft cotton, hand-stitched over about six weeks.\n\nMotifs: lotus, boats and rice fields. 90 x 108 inches. Hand wash cold." },
  { id: "p2", store_id: "s1", category_id: 1, category: "handicraft", name: "Kantha cushion covers, set of 2", slug: "kantha-cushion-covers",
    price: 950, unit: "piece", stock: 24, min_quantity: 1, origin_district: "Jamalpur", harvest_date: null, ageHours: 30,
    description: "Two 16 x 16 inch cushion covers in indigo and rust, with a concealed zip. Each pair is unique." },
  { id: "p3", store_id: "s4", category_id: 1, category: "handicraft", name: "Terracotta wall plate", slug: "terracotta-wall-plate",
    price: 950, unit: "piece", stock: 0, min_quantity: 1, origin_district: "Bogura", harvest_date: null, ageHours: 50,
    description: "Hand-carved river-clay plate with a fish and lotus pattern, fired in a wood kiln. 12 inch diameter." },
  { id: "p4", store_id: "s4", category_id: 1, category: "handicraft", name: "Shital pati floor mat", slug: "shital-pati-floor-mat",
    price: 1650, unit: "piece", stock: 9, min_quantity: 1, origin_district: "Sylhet", harvest_date: null, ageHours: 80,
    description: "Cool-to-the-touch mat woven from murta cane. 5 x 7 feet." },
  { id: "p5", store_id: "s2", category_id: 2, category: "gi_product", name: "Dhakai jamdani saree", slug: "dhakai-jamdani-saree",
    price: 18500, unit: "piece", stock: 2, min_quantity: 1, origin_district: "Narayanganj", harvest_date: null, ageHours: 3,
    description: "Handwoven on a pit loom with the motif held in the weaver's memory. Off-white body with a black and gold paar. About seven weeks on the loom." },
  { id: "p6", store_id: "s2", category_id: 2, category: "gi_product", name: "Rajshahi silk scarf", slug: "rajshahi-silk-scarf",
    price: 2200, unit: "piece", stock: 15, min_quantity: 1, origin_district: "Rajshahi", harvest_date: null, ageHours: 20,
    description: "Pure mulberry silk from Rajshahi, hand-dyed in deep green. 70 x 20 inches." },
  { id: "p7", store_id: "s2", category_id: 2, category: "gi_product", name: "Kalijira aromatic rice", slug: "kalijira-aromatic-rice",
    price: 210, unit: "kg", stock: 300, min_quantity: 2, origin_district: "Netrokona", harvest_date: null, ageHours: 60,
    description: "Tiny-grained, fragrant rice for polao and payesh. Packed in 2 kg cloth bags." },
  { id: "p8", store_id: "s4", category_id: 2, category: "gi_product", name: "Bogura doi, clay pot", slug: "bogura-doi",
    price: 320, unit: "piece", stock: 25, min_quantity: 1, origin_district: "Bogura", harvest_date: null, ageHours: 12,
    description: "Sweet, thick curd set in a traditional clay pot. 1 kg pot. Delivered within Bogura and Dhaka only." },
  { id: "p9", store_id: "s3", category_id: 3, category: "fresh_farm", name: "Himsagar mango", slug: "himsagar-mango",
    price: 180, unit: "kg", stock: 400, min_quantity: 5, origin_district: "Rajshahi", harvest_date: daysAgo(0), ageHours: 2,
    description: "Fibre-free, very sweet Himsagar, picked mature and ripened naturally. No carbide, no formalin. Sold in 5 kg crates." },
  { id: "p10", store_id: "s3", category_id: 3, category: "fresh_farm", name: "Free-range duck eggs", slug: "free-range-duck-eggs",
    price: 260, unit: "dozen", stock: 4, min_quantity: 1, origin_district: "Rajshahi", harvest_date: daysAgo(1), ageHours: 26,
    description: "Eggs from ducks raised on the pond and paddy edges. Rich yolks, ideal for curries." },
  { id: "p11", store_id: "s3", category_id: 3, category: "fresh_farm", name: "Cold-pressed mustard oil", slug: "cold-pressed-mustard-oil",
    price: 340, unit: "litre", stock: 60, min_quantity: 1, origin_district: "Rajshahi", harvest_date: daysAgo(4), ageHours: 90,
    description: "Pressed in a wooden ghani from this season's mustard. Strong, pungent and unrefined." },
  { id: "p12", store_id: "s3", category_id: 3, category: "fresh_farm", name: "Sundarban mustard-flower honey", slug: "sundarban-honey",
    price: 650, unit: "kg", stock: 18, min_quantity: 1, origin_district: "Satkhira", harvest_date: daysAgo(2), ageHours: 40,
    description: "Raw, unfiltered honey collected by our partner mouals at the edge of the Sundarbans." },
];

export const PREVIEW_PRODUCTS: (Product & { category: CategorySlug })[] = RAW.map(({ ageHours, ...p }) => ({
  ...p,
  images: [],
  status: "approved",
  rejection_reason: null,
  is_active: true,
  is_hidden_by_admin: false,
  created_at: created(ageHours),
  updated_at: created(ageHours),
}));
