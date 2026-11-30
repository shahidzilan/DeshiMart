// Checks the sales maths behind the admin Reports page and the seller's Sales report.
// Run: npm run test:reports (Node 24 reads the TypeScript file directly).
import assert from "node:assert/strict";
import { summarize, rangeFor } from "../src/features/reports/summary.ts";

const s = summarize([
  { order_id: "o1", product_name: "Kantha", quantity: 2, subtotal: "1000.00", status: "delivered", seller: "Stitch House" },
  { order_id: "o1", product_name: "Mango", quantity: 5, subtotal: 600, status: "shipped", seller: "Rajshahi Farm" },
  { order_id: "o2", product_name: "Kantha", quantity: 1, subtotal: 500, status: "pending", seller: "Stitch House" },
  { order_id: "o3", product_name: "Honey", quantity: 1, subtotal: 900, status: "cancelled", seller: "Sundarban Honey" },
]);

assert.equal(s.orders, 2, "a fully cancelled order is not counted");
assert.equal(s.items, 8);
assert.equal(s.sales, 2100, "cancelled items are left out of sales");
assert.equal(s.delivered, 1000);
assert.equal(s.open, 1100);
assert.equal(s.cancelled, 900);
assert.equal(s.average, 1050);
assert.deepEqual(s.topProducts[0], { name: "Kantha", items: 3, sales: 1500 });
assert.equal(s.topSellers.length, 2, "a seller with only cancelled items has no sales");
assert.equal(summarize([]).average, 0, "no orders: no division by zero");
assert.equal(rangeFor("nonsense").range.key, "30", "unknown period falls back to 30 days");
assert.equal(rangeFor("all").since, null);

console.log("Report maths: all checks passed");
