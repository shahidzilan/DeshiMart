// Runs the real Supabase migrations inside an in-memory Postgres (PGlite) with
// small stubs for Supabase's auth and storage schemas, then checks the security
// rules by acting as different users. Run with: npm run test:db
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

const root = path.resolve(import.meta.dirname, "..");
const db = new PGlite();

const STUBS = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    raw_user_meta_data jsonb not null default '{}'
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql immutable as $$
    select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
  $$;
  alter table storage.objects enable row level security;
  grant usage on schema storage to authenticated;
  grant select, insert, update, delete on storage.objects to authenticated;
  grant execute on function storage.foldername(text) to authenticated;
`;

let passed = 0;
let failed = 0;
function check(name, condition, detail = "") {
  if (condition) {
    passed++;
    console.log(`  ok    ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} ${detail}`);
  }
}

/** Run SQL as a given user (null = anon). Returns rows or throws. */
async function as(userId, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${userId ?? ""}', false);`);
  await db.exec(userId ? "set role authenticated" : "set role anon");
  try {
    const res = await db.query(sql, params);
    return res.rows;
  } finally {
    await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false);");
  }
}
async function expectError(name, fn, pattern) {
  try {
    await fn();
    check(name, false, "(expected an error, got success)");
  } catch (e) {
    const ok = pattern ? pattern.test(e.message) : true;
    check(name, ok, ok ? "" : `(wrong error: ${e.message})`);
  }
}
const sys = async (sql, params) => (await db.query(sql, params)).rows;

async function newUser(email, meta) {
  const [u] = await sys(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [email, JSON.stringify(meta)]
  );
  return u.id;
}

async function main() {
  await db.exec(STUBS);
  const migrations = fs.readdirSync(path.join(root, "supabase/migrations")).sort();
  for (const file of migrations) {
    await db.exec(fs.readFileSync(path.join(root, "supabase/migrations", file), "utf8"));
  }
  await db.exec(fs.readFileSync(path.join(root, "supabase/seed.sql"), "utf8"));
  console.log(`Applied ${migrations.length} migrations + seed\n`);

  console.log("Sign-up and roles");
  const hacker = await newUser("hacker@test.bd", { role: "admin", full_name: "Hacker" });
  const [hp] = await sys("select role from public.profiles where id = $1", [hacker]);
  check("sign-up requesting admin becomes customer", hp.role === "customer");

  const customer = await newUser("rina@test.bd", { role: "customer", full_name: "Rina" });
  const vendor = await newUser("karim@test.bd", { role: "vendor", full_name: "Karim" });
  const vendor2 = await newUser("selina@test.bd", { role: "vendor", full_name: "Selina" });
  const admin = await newUser("owner@test.bd", { role: "customer", full_name: "Owner" });
  await sys("update public.profiles set role = 'admin' where id = $1", [admin]); // SQL editor path
  const [vp] = await sys("select role from public.profiles where id = $1", [vendor]);
  check("vendor sign-up gets vendor role", vp.role === "vendor");

  await expectError("customer cannot make themselves admin",
    () => as(customer, "update public.profiles set role = 'admin' where id = $1", [customer]), /Roles cannot be changed/);
  await expectError("customer cannot unsuspend/suspend themselves",
    () => as(customer, "update public.profiles set is_suspended = true where id = $1", [customer]), /Not allowed/);
  const own = await as(customer, "update public.profiles set full_name = 'Rina Akter' where id = $1 returning full_name", [customer]);
  check("customer can edit own name", own[0]?.full_name === "Rina Akter");
  const others = await as(customer, "select id from public.profiles");
  check("customer sees only own profile", others.length === 1);

  console.log("\nStore application and approval");
  await expectError("customer cannot open a store",
    () => as(customer, `insert into public.stores (owner_id, name, slug, owner_name, phone, district, address)
      values ($1, 'Fake', 'fake', 'Rina', '017', 'Dhaka', 'x')`, [customer]));
  const [store] = await as(vendor, `insert into public.stores (owner_id, name, slug, owner_name, phone, district, address, status)
      values ($1, 'Jamalpur Stitch House', 'jamalpur-stitch-house', 'Karim', '01711000000', 'Jamalpur', 'Main Rd', 'approved')
      returning id, status`, [vendor]);
  check("vendor store starts pending even if they send 'approved'", store.status === "pending");
  const [details] = await as(vendor, `update public.stores set business_type = 'cooperative', categories = '{handicraft,gi_product}',
      trade_licence = 'TRAD/DNCC/1234', social_url = 'https://facebook.com/jamalpurstitch', years_active = 6
      where id = $1 returning business_type, categories, years_active`, [store.id]);
  check("vendor can save business details", details.business_type === "cooperative" && details.years_active === 6);
  await expectError("store link must be https",
    () => as(vendor, "update public.stores set social_url = 'javascript:alert(1)' where id = $1", [store.id]));
  await expectError("vendor cannot approve own store",
    () => as(vendor, "update public.stores set status = 'approved' where id = $1", [store.id]), /Only an admin/);
  const anonStores = await as(null, "select id from public.stores");
  check("pending store is hidden from the public", anonStores.length === 0);
  await expectError("vendor cannot add products before approval",
    () => as(vendor, `insert into public.products (store_id, category_id, name, slug, price, stock)
      values ($1, 1, 'Kantha', 'kantha', 100, 5)`, [store.id]));

  await expectError("reject requires a reason",
    () => as(admin, "select public.admin_review_store($1, 'reject', '')", [store.id]), /reason is required/);
  await as(admin, "select public.admin_review_store($1, 'reject', 'Please add a clearer logo')", [store.id]);
  const [rej] = await as(vendor, "select status, rejection_reason from public.stores where id = $1", [store.id]);
  check("vendor sees rejection reason", rej.status === "rejected" && rej.rejection_reason === "Please add a clearer logo");
  const [resub] = await as(vendor, "update public.stores set status = 'pending', description = 'Updated' where id = $1 returning status, resubmitted_at, rejection_reason", [store.id]);
  check("vendor can resubmit a rejected store", resub.status === "pending" && resub.resubmitted_at && resub.rejection_reason === null);
  await expectError("non-admin cannot call admin_review_store",
    () => as(vendor, "select public.admin_review_store($1, 'approve')", [store.id]), /Admin only/);
  await as(admin, "select public.admin_review_store($1, 'approve')", [store.id]);
  const anonStores2 = await as(null, "select id from public.stores");
  check("approved store is public", anonStores2.length === 1);
  const [logs] = await as(admin, "select count(*)::int as n from public.admin_logs");
  check("admin actions are logged", logs.n === 2);
  const vendorLogs = await as(vendor, "select * from public.admin_logs");
  check("vendors cannot read the audit log", vendorLogs.length === 0);

  console.log("\nProducts and visibility");
  const [p1] = await as(vendor, `insert into public.products (store_id, category_id, name, slug, price, stock, status, is_hidden_by_admin)
    values ($1, 1, 'Nakshi kantha', 'nakshi-kantha', 4800, 3, 'rejected', true) returning id, status, is_hidden_by_admin`, [store.id]);
  check("with approval OFF, new product goes live as approved", p1.status === "approved" && !p1.is_hidden_by_admin);
  let pub = await as(null, "select id from public.products");
  check("approved product is public", pub.length === 1);

  await as(admin, "select public.admin_set_setting('require_product_approval', 'true'::jsonb)");
  const [p2] = await as(vendor, `insert into public.products (store_id, category_id, name, slug, price, stock)
    values ($1, 3, 'Fazli mango', 'fazli-mango', 220, 50) returning id, status`, [store.id]);
  check("with approval ON, new product is pending", p2.status === "pending");
  const [p1edit] = await as(vendor, "update public.products set price = 5000 where id = $1 returning status", [p1.id]);
  check("with approval ON, price edit sends product back to pending", p1edit.status === "pending");
  const [p1stock] = await as(admin, "select public.admin_moderate_product($1, 'approve') ; ", [p1.id]).then(() =>
    as(vendor, "update public.products set stock = 4 where id = $1 returning status", [p1.id]));
  check("stock-only edit keeps product approved", p1stock.status === "approved");
  const [selfApprove] = await as(vendor, "update public.products set status = 'approved' where id = $1 returning status", [p2.id]);
  check("vendor cannot approve own product", selfApprove.status === "pending");
  pub = await as(null, "select id from public.products");
  check("pending product is not public", pub.length === 1);
  await as(admin, "select public.admin_moderate_product($1, 'approve')", [p2.id]);
  await as(admin, "select public.admin_set_setting('require_product_approval', 'false'::jsonb)");

  await as(admin, "select public.admin_moderate_product($1, 'hide')", [p2.id]);
  pub = await as(null, "select id from public.products");
  check("hidden product is not public", pub.length === 1);
  await as(admin, "select public.admin_moderate_product($1, 'unhide')", [p2.id]);
  await as(vendor, "update public.products set is_active = false where id = $1", [p2.id]);
  pub = await as(null, "select id from public.products");
  check("inactive product is not public", pub.length === 1);
  await as(vendor, "update public.products set is_active = true where id = $1", [p2.id]);

  const [store2] = await as(vendor2, `insert into public.stores (owner_id, name, slug, owner_name, phone, district, address)
      values ($1, 'Barind Orchards', 'barind-orchards', 'Selina', '01811000000', 'Rajshahi', 'Godagari') returning id`, [vendor2]);
  await as(admin, "select public.admin_review_store($1, 'approve')", [store2.id]);
  const [p3] = await as(vendor2, `insert into public.products (store_id, category_id, name, slug, price, stock)
    values ($1, 3, 'Duck eggs', 'duck-eggs', 260, 10) returning id`, [store2.id]);
  const stolen = await as(vendor2, "update public.products set price = 1 where id = $1 returning id", [p1.id]);
  check("vendor cannot edit another vendor's product", stolen.length === 0);
  await expectError("vendor cannot add product to another store",
    () => as(vendor2, `insert into public.products (store_id, category_id, name, slug, price, stock)
      values ($1, 1, 'Sneaky', 'sneaky', 10, 1)`, [store.id]));

  console.log("\nCart and checkout");
  await as(customer, "insert into public.cart_items (customer_id, product_id, quantity) values ($1, $2, 2), ($1, $3, 3)", [customer, p1.id, p3.id]);
  const foreignCart = await as(vendor, "select * from public.cart_items");
  check("other users cannot see a customer's cart", foreignCart.length === 0);
  await as(customer, "update public.cart_items set quantity = 99 where product_id = $1", [p3.id]);
  await expectError("cannot order more than stock",
    () => as(customer, "select public.place_order('Rina', '01700000000', 'House 1', 'Dhaka')"), /Only 10 left/);
  await as(customer, "update public.cart_items set quantity = 3 where product_id = $1", [p3.id]);
  const [{ place_order: orderId }] = await as(customer, "select public.place_order('Rina', '01700000000', 'House 1, Road 2', 'Dhaka')");
  check("order placed", !!orderId);
  const [ord] = await as(customer, "select order_number, total_amount, status from public.orders where id = $1", [orderId]);
  check("order total is correct", Number(ord.total_amount) === 2 * 5000 + 3 * 260, `(got ${ord.total_amount})`);
  check("order number is human readable", /^DM-\d{6}$/.test(ord.order_number), ord.order_number);
  const stocks = await sys("select slug, stock from public.products order by slug");
  const stockOf = (slug) => stocks.find((s) => s.slug === slug).stock;
  check("stock decreased", stockOf("nakshi-kantha") === 2 && stockOf("duck-eggs") === 7);
  const cartAfter = await as(customer, "select * from public.cart_items");
  check("cart cleared after order", cartAfter.length === 0);
  const v1Items = await as(vendor, "select store_id from public.order_items");
  check("vendor sees only their own order items", v1Items.length === 1 && v1Items[0].store_id === store.id);
  const v1Orders = await as(vendor, "select id from public.orders");
  check("vendor can see the order (for delivery address)", v1Orders.length === 1);
  const otherCustomer = await as(hacker, "select id from public.orders");
  check("other customers cannot see the order", otherCustomer.length === 0);
  const adminOrders = await as(admin, "select o.id, o.delivery_name, (select count(*)::int from public.order_items i where i.order_id = o.id) as items from public.orders o");
  check("admin sees every new order with its items", adminOrders.length === 1 && adminOrders[0].items === 2 && adminOrders[0].delivery_name === "Rina");

  console.log("\nOrder status");
  const [item1] = await as(vendor, "select id from public.order_items");
  const [item2] = await as(vendor2, "select id from public.order_items");
  await expectError("vendor cannot update another vendor's item",
    () => as(vendor, "select public.set_order_item_status($1, 'confirmed')", [item2.id]), /Not allowed/);
  await as(vendor, "select public.set_order_item_status($1, 'confirmed')", [item1.id]);
  let [o] = await as(customer, "select status from public.orders where id = $1", [orderId]);
  check("order stays pending until all items confirmed", o.status === "pending");
  await as(vendor2, "select public.set_order_item_status($1, 'confirmed')", [item2.id]);
  [o] = await as(customer, "select status, confirmed_at from public.orders where id = $1", [orderId]);
  check("order rolls up to confirmed", o.status === "confirmed" && o.confirmed_at);
  await expectError("status cannot move backwards",
    () => as(vendor, "select public.set_order_item_status($1, 'pending')", [item1.id]), /forward/);
  await expectError("customer cannot cancel once processing",
    () => as(customer, "select public.cancel_my_order($1)", [orderId]), /no longer be cancelled/);
  await as(vendor2, "select public.set_order_item_status($1, 'cancelled')", [item2.id]);
  const [eggs] = await sys("select stock from public.products where id = $1", [p3.id]);
  check("cancelling an item restocks it", eggs.stock === 10);
  await as(vendor, "select public.set_order_item_status($1, 'shipped')", [item1.id]);
  await as(vendor, "select public.set_order_item_status($1, 'delivered')", [item1.id]);
  [o] = await as(customer, "select status from public.orders where id = $1", [orderId]);
  check("delivered + cancelled items roll up to delivered", o.status === "delivered");

  console.log("\nReviews");
  const review = (who, productId, rating) =>
    as(who, "insert into public.reviews (product_id, customer_id, rating, comment, reviewer_name) values ($1, $2, $3, ' Lovely stitching ', 'Fake Name') returning id, reviewer_name, comment", [productId, who, rating]);
  await expectError("no review for an item that was cancelled, not delivered", () => review(customer, p3.id, 5), /row-level security/);
  await expectError("someone who never bought it cannot review", () => review(hacker, p1.id, 5), /row-level security/);
  await expectError("rating must be 1 to 5", () => review(customer, p1.id, 6));
  const [rv] = await review(customer, p1.id, 4);
  check("delivered buyer can review; the shown name comes from their profile", rv.reviewer_name === "Rina A." && rv.comment === "Lovely stitching", `(${rv.reviewer_name})`);
  await expectError("one review per product per customer", () => review(customer, p1.id, 5), /duplicate key/);
  await as(customer, "update public.reviews set rating = 5 where id = $1", [rv.id]);
  const [pr] = await as(null, "select rating_avg, rating_count from public.product_ratings where product_id = $1", [p1.id]);
  check("product rating updates and anyone can read it", Number(pr.rating_avg) === 5 && pr.rating_count === 1);
  const anonReviews = await as(null, "select reviewer_name, rating from public.reviews where product_id = $1", [p1.id]);
  check("anyone can read reviews", anonReviews.length === 1);
  const hacked = await as(hacker, "update public.reviews set rating = 1 where id = $1 returning id", [rv.id]);
  check("nobody can edit someone else's review", hacked.length === 0);
  await expectError("nobody can write ratings directly",
    () => as(vendor, "update public.product_ratings set rating_avg = 5, rating_count = 99 where product_id = $1", [p1.id]));
  const [newOrder] = await sys("select order_number from public.orders where id = $1", [orderId]);
  check("order number keeps its prefix", /^(HT|DM)-\d{6}$/.test(newOrder.order_number));

  console.log("\nSuspension");
  await as(admin, "select public.admin_review_store($1, 'suspend', 'Fake reviews')", [store.id]);
  pub = await as(null, "select id from public.products");
  check("suspended store's products disappear", pub.every((r) => r.id !== p1.id));
  const pubStores = await as(null, "select slug from public.stores");
  check("suspended store disappears", !pubStores.some((s) => s.slug === "jamalpur-stitch-house"));
  const [mine] = await as(vendor, "select status, suspension_reason from public.stores where owner_id = $1", [vendor]);
  check("vendor sees suspension notice", mine.status === "suspended" && mine.suspension_reason === "Fake reviews");
  await as(admin, "select public.admin_review_store($1, 'restore')", [store.id]);
  await as(admin, "select public.admin_set_user_suspended($1, true, 'spam')", [customer]);
  await expectError("suspended user cannot add to cart",
    () => as(customer, "insert into public.cart_items (customer_id, product_id, quantity) values ($1, $2, 1)", [customer, p1.id]));
  await expectError("admin cannot be suspended",
    () => as(admin, "select public.admin_set_user_suspended($1, true)", [admin]), /cannot be suspended/);

  console.log("\nAdmin adds and edits products");
  const [hc] = await sys("select id from public.categories where slug = 'handicraft'");
  const newProduct = JSON.stringify({
    category_id: hc.id, name: "Admin kantha", slug: "admin-kantha", description: "Added by the admin",
    price: 1500, unit: "piece", stock: 3, min_quantity: 1, origin_district: "Jamalpur", images: [], is_active: true,
  });
  await expectError("vendor cannot use the admin product function",
    () => as(vendor, "select public.admin_save_product(null, $1, $2::jsonb)", [store.id, newProduct]), /Admin only/);
  await expectError("admin product needs a real store",
    () => as(admin, "select public.admin_save_product(null, gen_random_uuid(), $1::jsonb)", [newProduct]), /Store not found/);
  const [{ admin_save_product: adminPid }] = await as(admin, "select public.admin_save_product(null, $1, $2::jsonb)", [store.id, newProduct]);
  const [ap] = await sys("select store_id, status, price from public.products where id = $1", [adminPid]);
  check("admin adds a product to a vendor's store, approved at once", ap.store_id === store.id && ap.status === "approved");
  pub = await as(null, "select id from public.products");
  check("admin-added product shows in the shop", pub.some((r) => r.id === adminPid));
  const [before] = await sys("select status from public.products where id = $1", [p1.id]);
  const edit = JSON.parse(newProduct);
  await as(admin, "select public.admin_save_product($1, null, $2::jsonb)", [p1.id, JSON.stringify({ ...edit, name: "Edited by admin", price: 999 })]);
  const [after] = await sys("select name, price, status, slug from public.products where id = $1", [p1.id]);
  check("admin edits a vendor's product, keeping its status and link", after.name === "Edited by admin" && Number(after.price) === 999 && after.status === before.status && after.slug !== "admin-kantha");
  const adminLogs = await as(admin, "select action from public.admin_logs where action in ('product.create', 'product.edit')");
  check("admin product changes are in the audit log", adminLogs.length === 2);
  await sys("insert into public.reviews (product_id, customer_id, rating) values ($1, $2, 3)", [adminPid, customer]);
  await as(admin, "select public.admin_moderate_product($1, 'delete')", [adminPid]);
  const leftover = await sys("select * from public.product_ratings where product_id = $1", [adminPid]);
  check("deleting a reviewed product removes its reviews and rating", leftover.length === 0);

  console.log("\nBanners, removing customers, GI certificate");
  let banners = await as(null, "select title from public.banners");
  check("the three starting banners are public", banners.length === 3);
  check("the brand is one word in the banners", banners.some((b) => b.title === "Sell on DeshiMart") && !banners.some((b) => b.title.includes("Deshi Mart")));
  const banner = JSON.stringify({ title: "Mango season", body: "", cta_label: "Shop mangoes", cta_href: "/category/fresh-farm", image_url: "https://example.supabase.co/x.jpg", tone: "forest", sort_order: 9, is_active: false });
  await expectError("only the admin can add banners", () => as(vendor, "select public.admin_save_banner(null, $1::jsonb)", [banner]), /Admin only/);
  const [{ admin_save_banner: bannerId }] = await as(admin, "select public.admin_save_banner(null, $1::jsonb)", [banner]);
  banners = await as(null, "select id from public.banners");
  const adminBanners = await as(admin, "select id from public.banners");
  check("a switched-off banner is hidden from visitors but not from the admin", banners.length === 3 && adminBanners.length === 4);
  await expectError("banner links must stay on the site",
    () => as(admin, "select public.admin_save_banner($1, $2::jsonb)", [bannerId, JSON.stringify({ ...JSON.parse(banner), cta_href: "https://evil.example" })]), /check constraint/);
  await as(admin, "select public.admin_delete_banner($1)", [bannerId]);
  const bannerLogs = await as(admin, "select action from public.admin_logs where action like 'banner.%'");
  check("banner changes are in the audit log", bannerLogs.length === 2);

  await expectError("a customer with orders cannot be removed",
    () => as(admin, "select public.admin_remove_user($1)", [customer]), /has orders/);
  await expectError("a seller cannot be removed, only suspended",
    () => as(admin, "select public.admin_remove_user($1)", [vendor2]), /Only customer accounts/);
  const temp = await newUser("temp@test.bd", { role: "customer", full_name: "Temp" });
  await expectError("only the admin can remove accounts", () => as(vendor, "select public.admin_remove_user($1)", [temp]), /Admin only/);
  await as(admin, "select public.admin_remove_user($1)", [temp]);
  const gone = await sys("select id from public.profiles where id = $1", [temp]);
  check("admin removes a customer without orders", gone.length === 0);

  const giProduct = JSON.stringify({ ...JSON.parse(newProduct), name: "Jamdani with certificate", slug: "jamdani-gi", gi_certificate: "GI-0001" });
  const [{ admin_save_product: giPid }] = await as(admin, "select public.admin_save_product(null, $1, $2::jsonb)", [store.id, giProduct]);
  const [gi] = await sys("select gi_certificate from public.products where id = $1", [giPid]);
  check("a product can carry its GI certificate", gi.gi_certificate === "GI-0001");

  console.log("\nStorage");
  await as(vendor, "insert into storage.objects (bucket_id, name) values ('product-images', $1)", [`${vendor}/a.webp`]);
  check("vendor can upload into own folder", true);
  await expectError("vendor cannot upload into someone else's folder",
    () => as(vendor, "insert into storage.objects (bucket_id, name) values ('product-images', $1)", [`${vendor2}/x.webp`]));
  await as(vendor, "insert into storage.objects (bucket_id, name) values ('vendor-documents', $1)", [`${vendor}/trade-licence.pdf`]);
  const docsOther = await as(vendor2, "select * from storage.objects where bucket_id = 'vendor-documents'");
  const docsAdmin = await as(admin, "select * from storage.objects where bucket_id = 'vendor-documents'");
  check("vendor documents are private to owner and admin", docsOther.length === 0 && docsAdmin.length === 1);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
