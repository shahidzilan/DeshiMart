// Creates demo accounts, 3 approved stores and 3 products per category.
// Run with: npm run seed:demo   (reads .env.local; needs SUPABASE_SERVICE_ROLE_KEY and DEMO_PASSWORD)
// Safe to run more than once: existing demo users/stores/products are reused.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.DEMO_PASSWORD;
if (!url || !serviceKey || !password) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and DEMO_PASSWORD in .env.local first.");
  process.exit(1);
}
if (password.length < 8) {
  console.error("DEMO_PASSWORD must be at least 8 characters.");
  process.exit(1);
}

const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

const VENDORS = [
  {
    email: "jamalpur.stitch@example.com",
    full_name: "Rokeya Begum",
    phone: "01711000001",
    store: {
      name: "Jamalpur Stitch House",
      slug: "jamalpur-stitch-house",
      district: "Jamalpur",
      address: "Nandina Bazar Road, Jamalpur Sadar",
      description:
        "A cooperative of 30 women embroiderers making nakshi kantha the slow way: layered cotton saris, running stitch and stories drawn from village life.",
    },
    products: [
      { cat: "handicraft", name: "Nakshi kantha bedcover", price: 4800, unit: "piece", stock: 6, origin: "Jamalpur",
        description: "Double-bed kantha made from four layers of soft cotton, hand-stitched over about six weeks. Motifs: lotus, boats and rice fields. 90 x 108 inches. Hand wash cold." },
      { cat: "handicraft", name: "Kantha cushion covers, set of 2", price: 950, unit: "piece", stock: 24, origin: "Jamalpur",
        description: "Two 16 x 16 inch cushion covers in indigo and rust, with a concealed zip. Each pair is unique." },
      { cat: "handicraft", name: "Hand-embroidered kantha stole", price: 1450, unit: "piece", stock: 3, origin: "Jamalpur",
        description: "Lightweight cotton stole with dense running-stitch borders. 72 x 22 inches." },
    ],
  },
  {
    email: "rupganj.looms@example.com",
    full_name: "Abdul Karim",
    phone: "01811000002",
    store: {
      name: "Rupganj Looms",
      slug: "rupganj-looms",
      district: "Narayanganj",
      address: "Tarabo, Rupganj, Narayanganj",
      description:
        "Third-generation jamdani weavers from the banks of the Shitalakshya. We also bring GI rice and silk from partner families across the country.",
    },
    products: [
      { cat: "gi_product", name: "Dhakai jamdani saree", price: 18500, unit: "piece", stock: 2, origin: "Narayanganj",
        description: "Handwoven on a pit loom with the motif held in the weaver's memory. Fine cotton count, off-white body with a black and gold paar. Takes about seven weeks to weave." },
      { cat: "gi_product", name: "Rajshahi silk scarf", price: 2200, unit: "piece", stock: 15, origin: "Rajshahi",
        description: "Pure mulberry silk from Rajshahi, hand-dyed in deep green. 70 x 20 inches." },
      { cat: "gi_product", name: "Kalijira aromatic rice", price: 210, unit: "kg", stock: 300, min: 2, origin: "Netrokona",
        description: "Tiny-grained, fragrant rice, ideal for polao and payesh. Packed in 2 kg cloth bags." },
      { cat: "handicraft", name: "Jute market tote", price: 380, unit: "piece", stock: 40, origin: "Narayanganj",
        description: "Sturdy natural jute tote with cotton handles. Holds up to 10 kg." },
    ],
  },
  {
    email: "barind.orchards@example.com",
    full_name: "Selina Akter",
    phone: "01911000003",
    store: {
      name: "Barind Orchards",
      slug: "barind-orchards",
      district: "Rajshahi",
      address: "Godagari, Rajshahi",
      description:
        "Family orchard and farm in the Barind tract. We pick to order and ship within a day, so what reaches you is as fresh as it gets.",
    },
    products: [
      { cat: "fresh_farm", name: "Himsagar mango", price: 180, unit: "kg", stock: 400, min: 5, origin: "Rajshahi", harvest: 0,
        description: "Fibre-free, very sweet Himsagar, picked mature and ripened naturally. No carbide, no formalin. Sold in 5 kg crates." },
      { cat: "fresh_farm", name: "Free-range duck eggs", price: 260, unit: "dozen", stock: 30, origin: "Rajshahi", harvest: 1,
        description: "Eggs from ducks raised on the pond and paddy edges. Rich yolks, ideal for curries." },
      { cat: "fresh_farm", name: "Cold-pressed mustard oil", price: 340, unit: "litre", stock: 60, origin: "Rajshahi", harvest: 4,
        description: "Pressed in a wooden ghani from this season's mustard. Strong, pungent and unrefined." },
    ],
  },
];

async function ensureUser({ email, full_name, phone, role }) {
  const { data, error } = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, phone, role },
  });
  if (!error) return data.user.id;
  if (!/already|registered|exists/i.test(error.message)) throw error;
  for (let page = 1; page < 50; page++) {
    const { data: list, error: e } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (e) throw e;
    const found = list.users.find((u) => u.email === email);
    if (found) return found.id;
    if (list.users.length < 200) break;
  }
  throw new Error(`Could not find or create ${email}`);
}

async function main() {
  const { data: cats, error: catErr } = await db.from("categories").select("id, slug");
  if (catErr || !cats?.length) throw new Error("Categories missing. Run supabase/setup.sql first.");
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  for (const v of VENDORS) {
    const uid = await ensureUser({ ...v, role: "vendor" });
    const { data: store, error: sErr } = await db
      .from("stores")
      .upsert(
        { owner_id: uid, owner_name: v.full_name, phone: v.phone, ...v.store, status: "approved", approved_at: new Date().toISOString() },
        { onConflict: "owner_id" }
      )
      .select("id")
      .single();
    if (sErr) throw sErr;

    for (const p of v.products) {
      const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const { error: pErr } = await db.from("products").upsert(
        {
          store_id: store.id,
          category_id: catId[p.cat],
          name: p.name,
          slug,
          description: p.description,
          price: p.price,
          unit: p.unit,
          stock: p.stock,
          min_quantity: p.min ?? 1,
          origin_district: p.origin,
          harvest_date: p.harvest != null ? daysAgo(p.harvest) : null,
          images: [],
          status: "approved",
          is_active: true,
        },
        { onConflict: "slug" }
      );
      if (pErr) throw pErr;
    }
    console.log(`Store ready: ${v.store.name} (${v.email})`);
  }

  await ensureUser({ email: "customer@example.com", full_name: "Nusrat Jahan", phone: "01611000004", role: "customer" });
  await ensureUser({ email: "new.vendor@example.com", full_name: "Mizanur Rahman", phone: "01511000005", role: "vendor" });
  console.log("Demo customer: customer@example.com");
  console.log("Demo vendor without a store (to test the application flow): new.vendor@example.com");
  console.log("All demo accounts use the DEMO_PASSWORD from .env.local.");
  console.log("Products have no photos yet: log in as a demo vendor and upload some from the dashboard.");
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
