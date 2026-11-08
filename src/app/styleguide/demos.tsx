"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { QuantityStepper } from "@/components/quantity-stepper";
import { formatBDT } from "@/lib/format";

export function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        onClick={() =>
          toast.success("Added to cart", { description: "Nakshi kantha, 1 piece" })
        }
      >
        Success toast
      </Button>
      <Button
        variant="outline"
        onClick={() => toast("Store approved", { description: "Rangpur Weavers is now live." })}
      >
        Info toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Not enough stock", { description: "Only 3 kg of Rajshahi mango left." })
        }
      >
        Error toast
      </Button>
    </div>
  );
}

export function StepperDemo() {
  const [qty, setQty] = useState(2);
  const [small, setSmall] = useState(1);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <QuantityStepper value={qty} onChange={setQty} min={1} max={10} />
      <QuantityStepper value={small} onChange={setSmall} size="sm" max={5} />
      <p className="text-sm text-ink-soft">
        Clamped to stock. Value: <span className="tabular-nums text-ink">{qty}</span>
      </p>
    </div>
  );
}

const demoCart = [
  { id: "1", name: "Nakshi kantha bedcover", store: "Jamalpur Stitch House", price: 4800, qty: 1 },
  { id: "2", name: "Rajshahi Fazli mango", store: "Barind Orchards", price: 220, qty: 3 },
];

export function CartDrawerDemo() {
  const [items, setItems] = useState(demoCart);
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">
          <ShoppingBag aria-hidden />
          Open cart drawer
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-line">
          <SheetTitle className="font-heading text-2xl">Your cart</SheetTitle>
          <SheetDescription>{items.length} items from 2 stores</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 divide-y divide-line overflow-y-auto px-4">
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 py-4">
              <div className="size-16 shrink-0 rounded-md border border-line-strong" aria-hidden />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div>
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-ink-soft">{item.store}</p>
                </div>
                <div className="flex items-center justify-between">
                  <QuantityStepper
                    size="sm"
                    value={item.qty}
                    onChange={(qty) =>
                      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, qty } : p)))
                    }
                  />
                  <span className="tabular-nums">{formatBDT(item.price * item.qty)}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${item.name}`}
                onClick={() => setItems((prev) => prev.filter((p) => p.id !== item.id))}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
        <SheetFooter className="border-t border-line">
          <div className="flex items-baseline justify-between">
            <span className="text-ink-soft">Subtotal</span>
            <span className="font-heading text-2xl tabular-nums">{formatBDT(total)}</span>
          </div>
          <Separator className="bg-line" />
          <Button size="lg" className="w-full" disabled={items.length === 0}>
            Checkout, cash on delivery
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
