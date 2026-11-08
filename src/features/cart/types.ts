import type { ProductUnit } from "@/types/db";

export type CartLine = {
  id: string;
  productId: string;
  quantity: number;
  name: string;
  slug: string;
  price: number;
  unit: ProductUnit;
  image: string | null;
  stock: number;
  minQuantity: number;
  storeId: string;
  storeName: string;
  storeSlug: string;
  /** false when the product was hidden, deactivated or its store suspended since it was added */
  available: boolean;
};

export function cartTotals(lines: CartLine[]) {
  const usable = lines.filter((l) => l.available);
  const subtotal = usable.reduce((s, l) => s + l.price * l.quantity, 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);
  const stores = new Set(usable.map((l) => l.storeId)).size;
  const problems = lines.filter(
    (l) => !l.available || l.quantity > l.stock || l.quantity < l.minQuantity
  );
  return { subtotal, count, stores, problems };
}
