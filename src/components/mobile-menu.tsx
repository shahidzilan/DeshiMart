"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, Store, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/*
 * Under 768px (no search bar in the header) a full-screen sheet holds the categories, search
 * and, under 640px, "Join as a vendor": 56px rows that close it on any tap.
 */
export function MobileMenu({ items, className }: { items: { href: string; label: string }[]; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className={cn("size-11", className)} aria-label="Menu" aria-expanded={open}>
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" showCloseButton={false} className="h-svh gap-0 border-0 p-0">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Categories and search</SheetDescription>
        <div className="wrap flex h-[var(--nav)] shrink-0 items-center justify-between border-b border-line">
          <span className="font-heading text-2xl leading-none">Menu</span>
          <SheetClose asChild>
            <Button variant="outline" size="icon" className="size-11" aria-label="Close menu">
              <X className="size-5" aria-hidden />
            </Button>
          </SheetClose>
        </div>
        <nav aria-label="Menu" className="wrap flex flex-col" onClick={() => setOpen(false)}>
          {items.map((n) => (
            <Link key={n.href} href={n.href} className="flex h-14 items-center border-b border-line text-lg font-medium">
              {n.label}
            </Link>
          ))}
          <Link href="/search" className="flex h-14 items-center gap-2 border-b border-line text-lg font-medium">
            <Search className="size-5" aria-hidden />
            Search
          </Link>
          <Button asChild size="lg" className="mt-8 w-full sm:hidden">
            <Link href="/signup?role=vendor">
              <Store aria-hidden />
              Join as a vendor
            </Link>
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
