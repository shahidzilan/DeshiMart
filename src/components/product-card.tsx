import Link from "next/link";
import Image from "next/image";
import { ViewTransition } from "react";
import { MapPin, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Stars } from "@/components/stars";
import { cn } from "@/lib/utils";
import { formatPricePerUnit, harvestLabel, type Unit } from "@/lib/format";

export type CategorySlug = "handicraft" | "gi_product" | "fresh_farm";

export type ProductCardData = {
  href: string;
  name: string;
  price: number;
  unit: Unit;
  storeName: string;
  imageUrl?: string | null;
  originDistrict?: string | null;
  harvestDate?: string | null;
  inStock?: boolean;
  rating?: number;
  ratingCount?: number;
};

type ProductCardProps = {
  product: ProductCardData;
  category: CategorySlug;
  /** Reference time for harvest labels; pass a fixed date when prerendering. */
  now?: Date;
  /** "light" renders GI cards for a white background (mixed grids). */
  tone?: "auto" | "light";
  className?: string;
};

/**
 * One card, three personalities (DESIGN.md):
 * - handicraft: tall image-first gallery card
 * - gi_product: sits on ink, white text, "Origin: district" label
 * - fresh_farm: white and airy, green harvest badge
 */
/* Without a photo, the card becomes a printed label in its category's colour. */
const LABEL: Record<CategorySlug, string> = {
  handicraft: "surface-ink border-ink bg-ink text-paper",
  gi_product: "border-paper bg-paper text-ink",
  fresh_farm: "surface-forest border-forest bg-forest text-paper",
};

export function ProductCard({ product, category, now, tone = "auto", className }: ProductCardProps) {
  const onInk = category === "gi_product" && tone === "auto";
  const aspect = category === "handicraft" ? "aspect-[4/5]" : "aspect-square";
  const hasPhoto = Boolean(product.imageUrl);
  const label = category === "gi_product" && !onInk ? "surface-ink border-ink bg-ink text-paper" : LABEL[category];
  const titleSize = category === "handicraft" ? "text-xl" : "text-lg";

  return (
    <Link
      href={product.href}
      className={cn("card-link group flex flex-col gap-3 rounded-md", onInk ? "text-paper" : "text-ink", className)}
    >
      <div
        className={cn(
          "card-frame relative overflow-hidden rounded-md border",
          aspect,
          hasPhoto ? (onInk ? "border-paper/15" : "border-line-strong") : label
        )}
      >
        {hasPhoto ? (
          <ViewTransition name={`product-${product.href.split("/").pop()}`} share="morph" default="none">
            <div className="zoom absolute inset-0">
              <Image
                src={product.imageUrl!}
                alt={product.name}
                fill
                // The frame crops landscape photos to a square or 4:5, so ask for about twice the frame's width.
                sizes="(min-width: 1024px) 50vw, (min-width: 640px) 66vw, 100vw"
                className="object-cover"
              />
            </div>
          </ViewTransition>
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-4 md:p-5">
            <span className="flex min-h-6 items-center gap-1 text-xs opacity-80">
              {category !== "fresh_farm" && product.originDistrict && (
                <>
                  <MapPin className="size-3" aria-hidden />
                  {product.originDistrict}
                </>
              )}
            </span>
            <p className="font-heading text-2xl leading-[1.08] text-balance break-words md:text-[1.75rem]">
              {product.name}
            </p>
          </div>
        )}
        {category === "fresh_farm" && product.harvestDate && (
          <Badge variant={hasPhoto ? "default" : "green"} className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate">
            <Leaf aria-hidden />
            {harvestLabel(product.harvestDate, now)}
          </Badge>
        )}
        {product.inStock === false && (
          <Badge variant={category === "handicraft" && !hasPhoto ? "inverse" : "ink"} className="absolute top-3 right-3">
            Out of stock
          </Badge>
        )}
      </div>

      <div className="space-y-1">
        {hasPhoto && category === "gi_product" && product.originDistrict && (
          <p className={cn("flex items-center gap-1 text-xs", onInk ? "text-paper/70" : "text-ink-soft")}>
            <MapPin className="size-3" aria-hidden />
            Origin: {product.originDistrict}
          </p>
        )}
        {hasPhoto && (
          <p className={cn("font-heading leading-snug", titleSize)}>
            <span className="draw-line">{product.name}</span>
          </p>
        )}
        <p className={cn("text-sm", onInk ? "text-paper/70" : "text-ink-soft")}>{product.storeName}</p>
        {product.ratingCount ? (
          <Stars value={product.rating ?? 0} count={product.ratingCount} className={onInk ? "text-paper" : undefined} />
        ) : null}
        <p className={cn("font-medium tabular-nums", category === "fresh_farm" && "text-forest")}>
          {formatPricePerUnit(product.price, product.unit)}
        </p>
      </div>
    </Link>
  );
}
