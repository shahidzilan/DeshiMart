/** Sales figures from order items, shared by the admin Reports page and the seller's Sales report. */

export type SaleItem = {
  order_id: string;
  product_name: string;
  quantity: number;
  subtotal: number | string;
  status: string;
  seller?: string | null;
};

export type TopRow = { name: string; items: number; sales: number };

export type Summary = {
  /** orders with at least one item that was not cancelled */
  orders: number;
  items: number;
  /** value of everything ordered, not counting cancelled items */
  sales: number;
  /** cash on delivery: delivered items are the money actually received */
  delivered: number;
  /** ordered but not delivered yet */
  open: number;
  cancelled: number;
  average: number;
  topProducts: TopRow[];
  topSellers: TopRow[];
};

const total = (list: SaleItem[]) => list.reduce((s, i) => s + Number(i.subtotal), 0);

function top(list: SaleItem[], key: (i: SaleItem) => string | null | undefined): TopRow[] {
  const rows = new Map<string, TopRow>();
  for (const i of list) {
    const k = key(i);
    if (!k) continue;
    const r = rows.get(k) ?? { name: k, items: 0, sales: 0 };
    r.items += i.quantity;
    r.sales += Number(i.subtotal);
    rows.set(k, r);
  }
  return [...rows.values()].sort((a, b) => b.sales - a.sales).slice(0, 5);
}

export function summarize(list: SaleItem[]): Summary {
  const live = list.filter((i) => i.status !== "cancelled");
  const orders = new Set(live.map((i) => i.order_id)).size;
  const sales = total(live);
  return {
    orders,
    items: live.reduce((s, i) => s + i.quantity, 0),
    sales,
    delivered: total(live.filter((i) => i.status === "delivered")),
    open: total(live.filter((i) => i.status !== "delivered")),
    cancelled: total(list.filter((i) => i.status === "cancelled")),
    average: orders ? sales / orders : 0,
    topProducts: top(live, (i) => i.product_name),
    topSellers: top(live, (i) => i.seller),
  };
}

export const RANGES = [
  { key: "7", label: "Last 7 days", days: 7 },
  { key: "30", label: "Last 30 days", days: 30 },
  { key: "all", label: "All time", days: null },
] as const;

/** The chosen period (last 30 days by default) and its start as an ISO date, null for all time. */
export function rangeFor(key: string | undefined) {
  const range = RANGES.find((r) => r.key === key) ?? RANGES[1];
  return { range, since: range.days ? new Date(Date.now() - range.days * 86_400_000).toISOString() : null };
}
