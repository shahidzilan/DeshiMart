// Creates demo accounts, 6 approved stores and 7 products per category (from demo-catalog.json).
// Run with: npm run seed:demo   (reads .env.local; needs SUPABASE_SERVICE_ROLE_KEY and DEMO_PASSWORD)
// Safe to run more than once: existing demo users/stores/products are reused.
import { readFileSync } from "node:fs";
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

// One catalogue for the real database and for preview mode.
const demo = JSON.parse(readFileSync(new URL("../src/features/catalog/demo-catalog.json", import.meta.url), "utf8"));
const VENDORS = demo.stores.map((s) => ({
  email: s.email,
  full_name: s.owner,
  phone: s.phone,
  store: { name: s.name, slug: s.slug, district: s.district, address: s.address, description: s.description },
  products: demo.products.filter((p) => p.store === s.key),
}));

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
