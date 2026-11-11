import { PackageSearch } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { CategorySlug } from "@/types/db";
import type { CatalogItem } from "./queries";

const GRID: Record<CategorySlug, string> = {
  // Handicraft: big gallery tiles
  handicraft: "grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3",
  gi_product: "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4",
  // Fresh Farm: airy, more space between items
  fresh_farm: "grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4",
};

export function ProductGrid({
  items,
  category,
  emptyTitle = "No products found",
  emptyText = "Try removing a filter or check back soon. New products are added every week.",
  emptyAction,
  gridClassName,
}: {
  items: CatalogItem[];
  /** Fix the personality; otherwise each card uses its own category. */
  category?: CategorySlug;
  emptyTitle?: string;
  emptyText?: string;
  emptyAction?: React.ReactNode;
  /** Override the column layout, e.g. when the grid sits beside a photograph. */
  gridClassName?: string;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={emptyTitle}
        description={emptyText}
        action={emptyAction}
        className={category === "gi_product" ? "border-paper/20" : undefined}
      />
    );
  }
  const now = new Date();
  return (
    <div className={gridClassName ?? GRID[category ?? "gi_product"]}>
      {items.map((p) => (
        <ProductCard key={p.id} product={p} category={category ?? p.category} tone={category ? "auto" : "light"} now={now} className="reveal" />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8, dark }: { count?: number; dark?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className={cn("aspect-square w-full", dark && "bg-paper/10")} />
          <Skeleton className={cn("h-4 w-3/4", dark && "bg-paper/10")} />
          <Skeleton className={cn("h-4 w-1/3", dark && "bg-paper/10")} />
        </div>
      ))}
    </div>
  );
}
