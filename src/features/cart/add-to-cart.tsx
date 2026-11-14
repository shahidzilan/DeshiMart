"use client";

import { useState, useTransition } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatBDT } from "@/lib/format";
import { useCart, type AddMeta } from "./cart-context";

export function AddToCart({
  productId,
  name,
  price,
  stock,
  minQuantity,
  dark,
  meta,
}: {
  meta: AddMeta;
  productId: string;
  name: string;
  price: number;
  stock: number;
  minQuantity: number;
  dark?: boolean;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(Math.min(minQuantity, Math.max(stock, 1)));
  const [pending, start] = useTransition();
  const soldOut = stock < minQuantity;

  if (soldOut) {
    return (
      <p className="rounded-md border border-current/40 p-3 font-medium" role="status">
        Out of stock. Check back soon.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <label htmlFor="add-qty" className="block text-sm font-medium">
        Quantity
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper id="add-qty" value={qty} onChange={setQty} min={minQuantity} max={stock} />
        <span className="text-sm opacity-75">
          {stock <= 5 ? `Only ${stock} left` : `${stock} in stock`}
          {minQuantity > 1 && ` · minimum ${minQuantity}`}
        </span>
      </div>
      <Button
        size="lg"
        variant={dark ? "inverse" : "default"}
        className="w-full sm:w-auto"
        disabled={pending}
        onClick={() => start(async () => void (await add(productId, qty, name, meta)))}
      >
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <ShoppingBag aria-hidden />}
        Add to cart &middot; {formatBDT(price * qty)}
      </Button>
    </div>
  );
}
