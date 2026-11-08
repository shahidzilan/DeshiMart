"use client";

import Image from "next/image";
import Link from "next/link";
import { CircleAlert, ImageIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatBDT, formatPricePerUnit } from "@/lib/format";
import { useCart } from "./cart-context";
import type { CartLine } from "./types";

function lineProblem(l: CartLine): string | null {
  if (!l.available) return "No longer available. Please remove it.";
  if (l.stock === 0) return "Out of stock. Please remove it.";
  if (l.quantity > l.stock) return `Only ${l.stock} left. Lower the quantity.`;
  if (l.quantity < l.minQuantity) return `Minimum order is ${l.minQuantity}.`;
  return null;
}

/** Cart lines grouped by store. Used in the drawer and on /cart. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { lines, update, remove } = useCart();

  const groups = new Map<string, { storeName: string; storeSlug: string; lines: CartLine[] }>();
  for (const l of lines) {
    const key = l.storeId || "unavailable";
    if (!groups.has(key)) groups.set(key, { storeName: l.storeName || "Unavailable", storeSlug: l.storeSlug, lines: [] });
    groups.get(key)!.lines.push(l);
  }

  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([key, g]) => (
        <section key={key} aria-label={`Items from ${g.storeName}`}>
          <p className="mb-1 text-xs font-medium tracking-wide text-ink-soft uppercase">
            Sold by{" "}
            {g.storeSlug ? (
              <Link href={`/store/${g.storeSlug}`} onClick={onNavigate} className="text-ink hover:underline">
                {g.storeName}
              </Link>
            ) : (
              g.storeName
            )}
          </p>
          <ul className="divide-y divide-line">
            {g.lines.map((l) => {
              const problem = lineProblem(l);
              return (
                <li key={l.id} className="flex gap-3 py-4">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-md border border-line-strong">
                    {l.image ? (
                      <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <ImageIcon className="m-auto mt-6 size-4 text-ink/30" aria-hidden />
                    )}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div>
                      {l.slug && l.available ? (
                        <Link
                          href={`/product/${l.slug}`}
                          onClick={onNavigate}
                          className="line-clamp-2 font-medium hover:underline"
                        >
                          {l.name}
                        </Link>
                      ) : (
                        <p className="font-medium">{l.name}</p>
                      )}
                      <p className="text-sm text-ink-soft">{formatPricePerUnit(l.price, l.unit)}</p>
                      {problem && (
                        <p className="mt-1 flex items-center gap-1 text-sm font-medium">
                          <CircleAlert className="size-3.5" aria-hidden /> {problem}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      {l.available ? (
                        <QuantityStepper
                          size="sm"
                          value={l.quantity}
                          min={l.minQuantity}
                          max={Math.max(l.minQuantity, l.stock)}
                          label={`Quantity of ${l.name}`}
                          onChange={(q) => update(l.id, q)}
                        />
                      ) : (
                        <span />
                      )}
                      <span className="tabular-nums">{formatBDT(l.price * l.quantity)}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon-sm" aria-label={`Remove ${l.name}`} onClick={() => remove(l.id)}>
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
