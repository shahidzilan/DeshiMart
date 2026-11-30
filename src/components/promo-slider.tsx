"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PromoSlide = {
  title: string;
  text: string;
  cta: { label: string; href: string };
  image: { src: string; alt: string };
  tone: "ink" | "forest";
};

const INTERVAL = 6000;

/*
 * The homepage's promotional banner (the client's wireframe: "Banner / promotional slider").
 * It moves on by itself every 6 seconds, except while hovered or focused, when paused, and under
 * reduced motion. Every slide is in the HTML; only the current one is shown.
 */
export function PromoSlider({ slides }: { slides: PromoSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const go = (n: number) => setIndex((n + slides.length) % slides.length);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || held || reduced || slides.length < 2) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, held, slides.length]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Promotions"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {slides.map((s, i) => (
        <div
          key={i}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
          hidden={i !== index}
          className="grid overflow-hidden rounded-md md:min-h-[400px] md:grid-cols-2"
        >
          <div className={cn("flex flex-col justify-center gap-4 p-8 text-paper md:p-12", s.tone === "ink" ? "surface-ink bg-ink" : "surface-forest bg-forest")}>
            <h2 className="font-heading text-3xl leading-tight text-balance md:text-5xl">{s.title}</h2>
            {s.text && <p className="max-w-md text-lg text-paper/85">{s.text}</p>}
            <div className="mt-2">
              <Button asChild size="lg" variant="inverse">
                <Link href={s.cta.href}>
                  {s.cta.label}
                  <ArrowRight className="nudge-right" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] md:aspect-auto">
            <Image src={s.image.src} alt={s.image.alt} fill priority={i === 0} sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      ))}

      {slides.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex items-center">
            {slides.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="group flex size-11 items-center justify-center"
              >
                <span className={cn("h-1.5 rounded-xs transition-[width,background-color] duration-150", i === index ? "w-6 bg-forest" : "w-1.5 bg-ink/30 group-hover:bg-ink/60")} />
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon" className="size-11" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slides" : "Pause slides"}>
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-11" onClick={() => go(index - 1)} aria-label="Previous slide">
              <ChevronLeft aria-hidden />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-11" onClick={() => go(index + 1)} aria-label="Next slide">
              <ChevronRight aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
