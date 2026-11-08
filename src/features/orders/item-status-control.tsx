"use client";

import { useTransition } from "react";
import { Check, PackageCheck, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { OrderStatus } from "@/types/db";
import { setOrderItemStatusAction } from "./actions";

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string; icon: typeof Check }>> = {
  pending: { to: "confirmed", label: "Confirm", icon: Check },
  confirmed: { to: "shipped", label: "Mark shipped", icon: Truck },
  shipped: { to: "delivered", label: "Mark delivered", icon: PackageCheck },
};

export function ItemStatusControl({ itemId, status, productName }: { itemId: string; status: OrderStatus; productName: string }) {
  const [pending, start] = useTransition();
  const next = NEXT[status];
  const canCancel = status === "pending" || status === "confirmed";

  const run = (to: OrderStatus) =>
    start(async () => {
      const r = await setOrderItemStatusAction(itemId, to);
      if (r.ok) toast.success(r.message ?? "Updated", { description: productName });
      else toast.error(r.error);
    });

  if (!next && !canCancel) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {next && (
        <Button size="sm" disabled={pending} onClick={() => run(next.to)}>
          <next.icon aria-hidden /> {next.label}
        </Button>
      )}
      {canCancel && (
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`Cancel ${productName}? The stock will be returned.`)) run("cancelled");
          }}
        >
          <X aria-hidden /> Cancel
        </Button>
      )}
    </div>
  );
}
