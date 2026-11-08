import { Ban, Check, CircleX, Clock, EyeOff, PackageCheck, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { OrderStatus, ProductStatus, StoreStatus } from "@/types/db";

type AnyStatus = OrderStatus | ProductStatus | StoreStatus | "hidden" | "inactive";

const MAP: Record<AnyStatus, { label: string; variant: "default" | "outline" | "ink" | "green"; icon: typeof Check }> = {
  pending: { label: "Pending", variant: "outline", icon: Clock },
  approved: { label: "Approved", variant: "default", icon: Check },
  rejected: { label: "Rejected", variant: "ink", icon: CircleX },
  suspended: { label: "Suspended", variant: "ink", icon: Ban },
  confirmed: { label: "Confirmed", variant: "green", icon: Check },
  shipped: { label: "Shipped", variant: "green", icon: Truck },
  delivered: { label: "Delivered", variant: "default", icon: PackageCheck },
  cancelled: { label: "Cancelled", variant: "ink", icon: CircleX },
  hidden: { label: "Hidden by admin", variant: "ink", icon: EyeOff },
  inactive: { label: "Not shown", variant: "outline", icon: EyeOff },
};

export function StatusBadge({ status, label }: { status: AnyStatus; label?: string }) {
  const s = MAP[status];
  const Icon = s.icon;
  return (
    <Badge variant={s.variant}>
      <Icon aria-hidden />
      {label ?? s.label}
    </Badge>
  );
}
