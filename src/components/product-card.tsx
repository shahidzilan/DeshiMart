import Link from "next/link";
import Image from "next/image";
import { ImageIcon, MapPin, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
export function ProductCard({ product, category, now, tone = "auto", className }: ProductCardProps) {
  const onInk = category === "gi_product" && tone === "auto";
  const aspect = category === "handicraft" ? "aspect-[4/5]" : "aspect-square";

  return (
    <Link
      href={product.href}
      className={cn(
        "group flex flex-col gap-3 rounded-md",
        onInk ? "text-paper" : "text-ink",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-md border",
          aspect,
          onInk ? "border-paper/15" : "border-line-strong"
        )}
      >
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover"
          />
        ) : (
          // Typographic placeholder until the vendor uploads a photo.
          <div className={cn("relative flex h-full w-full items-end p-4", onInk ? "text-paper/25" : "text-ink/15")}>
            <span aria-hidden className="font-heading text-[7rem] leading-none md:text-[9rem]">
              {product.name.charAt(0)}
            </span>
            <ImageIcon className="absolute right-3 bottom-3 size-4" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </div>
        )}
        {category === "fresh_farm" && product.harvestDate && (
          <Badge className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate">
            <Leaf aria-hidden />
            {harvestLabel(product.harvestDate, now)}
          </Badge>
        )}
        {product.inStock === false && (
          <Badge variant="ink" className="absolute top-2 right-2">
            Out of stock
          </Badge>
        )}
      </div>

      <div className="space-y-1">
        {category === "gi_product" && product.originDistrict && (
          <p className={cn("flex items-center gap-1 text-xs tracking-wide uppercase", onInk ? "text-paper/70" : "text-ink-soft")}>
            <MapPin className="size-3" aria-hidden />
            Origin: {product.originDistrict}
          </p>
        )}
        <h3
          className={cn(
            "font-heading leading-snug underline-offset-4 group-hover:underline",
            category === "handicraft" ? "text-xl" : "text-lg"
          )}
        >
          {product.name}
        </h3>
        <p className={cn("text-sm", onInk ? "text-paper/70" : "text-ink-soft")}>{product.storeName}</p>
        <p className={cn("font-medium tabular-nums", category === "fresh_farm" && "text-forest")}>
          {formatPricePerUnit(product.price, product.unit)}
        </p>
      </div>
    </Link>
  );
}
