"use client";

import { useState, ViewTransition } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name, dark, slug }: { images: string[]; name: string; dark?: boolean; slug?: string }) {
  const [active, setActive] = useState(0);
  const border = dark ? "border-paper/15" : "border-line-strong";

  if (images.length === 0) {
    return (
      <div className={cn("relative flex aspect-square items-end rounded-md border p-6", border, dark ? "text-paper/25" : "text-ink/15")}>
        <span aria-hidden className="font-heading text-[12rem] leading-none md:text-[16rem]">{name.charAt(0)}</span>
        <ImageIcon className="absolute top-4 right-4 size-5" aria-hidden />
        <span className="sr-only">No photos yet</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className={cn("relative aspect-square overflow-hidden rounded-md border", border)}>
        {images.map((src, i) => {
          const img = (
          <Image
            key={src}
            src={src}
            alt={i === active ? `${name}, photo ${i + 1} of ${images.length}` : ""}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={cn("object-cover transition-opacity duration-150", i === active ? "opacity-100" : "opacity-0")}
            aria-hidden={i !== active}
          />
          );
          // The first photo continues the card's photo from the grid (a shared-element morph).
          return i === 0 && slug ? (
            <ViewTransition key={src} name={`product-${slug}`} share="morph" default="none">
              <div className="absolute inset-0">{img}</div>
            </ViewTransition>
          ) : (
            img
          );
        })}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto" aria-label="Choose photo">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-sm border-2 transition-colors duration-150 md:size-20",
                  i === active ? (dark ? "border-paper" : "border-forest") : "border-transparent hover:border-current/40"
                )}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
