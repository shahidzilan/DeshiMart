"use client";

import { createContext, useContext, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/native-select";
import { cn } from "@/lib/utils";

const PendingContext = createContext(false);

/** Holds the transition so the grid can dim while new results load (no full page reload). */
/** `categories` (search page) and `sellers` add those filters; both are kept in the URL like the rest. */
export function FilterArea({
  districts,
  sellers,
  categories,
  dark,
  children,
}: {
  districts: string[];
  sellers?: { id: string; name: string }[];
  categories?: { value: string; label: string }[];
  dark?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const set = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  };

  const active = ["category", "seller", "district", "min", "max", "stock"].some((k) => params.get(k));
  const fieldCls = dark ? "border-paper bg-ink text-paper" : undefined;

  return (
    <PendingContext.Provider value={pending}>
      <div className="mb-8 border-y border-current/15 py-4">
        <p className="sr-only" aria-live="polite">{pending ? "Updating results" : ""}</p>
        <div className="flex flex-wrap items-end gap-4">
          <SlidersHorizontal className="mb-3 hidden size-4 sm:block" aria-hidden />
          {categories && (
            <div className="w-full space-y-1 sm:w-44">
              <Label htmlFor="f-category" className="text-xs">Category</Label>
              <NativeSelect id="f-category" className={fieldCls} value={params.get("category") ?? ""}
                onChange={(e) => set({ category: e.target.value })}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </NativeSelect>
            </div>
          )}
          {sellers && (
            <div className="w-full space-y-1 sm:w-52">
              <Label htmlFor="f-seller" className="text-xs">Seller</Label>
              <NativeSelect id="f-seller" className={fieldCls} value={params.get("seller") ?? ""}
                onChange={(e) => set({ seller: e.target.value })}>
                <option value="">All sellers</option>
                {sellers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </NativeSelect>
            </div>
          )}
          <div className="w-full space-y-1 sm:w-44">
            <Label htmlFor="f-district" className="text-xs">District</Label>
            <NativeSelect id="f-district" className={fieldCls} value={params.get("district") ?? ""}
              onChange={(e) => set({ district: e.target.value })}>
              <option value="">All districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </NativeSelect>
          </div>
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              set({ min: String(fd.get("min") ?? ""), max: String(fd.get("max") ?? "") });
            }}
          >
            <div className="w-24 space-y-1">
              <Label htmlFor="f-min" className="text-xs">Min price</Label>
              <Input id="f-min" name="min" type="number" inputMode="numeric" min={0} placeholder="0" className={fieldCls}
                defaultValue={params.get("min") ?? ""} key={`min-${params.get("min")}`}
                onBlur={(e) => e.currentTarget.form?.requestSubmit()} />
            </div>
            <div className="w-24 space-y-1">
              <Label htmlFor="f-max" className="text-xs">Max price</Label>
              <Input id="f-max" name="max" type="number" inputMode="numeric" min={0} placeholder="Any" className={fieldCls}
                defaultValue={params.get("max") ?? ""} key={`max-${params.get("max")}`}
                onBlur={(e) => e.currentTarget.form?.requestSubmit()} />
            </div>
            <button
              type="submit"
              className="sr-only focus-visible:not-sr-only focus-visible:inline-flex focus-visible:h-10 focus-visible:items-center focus-visible:rounded-md focus-visible:border focus-visible:border-current focus-visible:px-3 focus-visible:text-sm"
            >
              Apply price
            </button>
          </form>
          <div className="flex h-10 items-center gap-2">
            <Checkbox id="f-stock" aria-label="In stock only" checked={params.get("stock") === "1"}
              className={dark ? "border-paper" : undefined}
              onCheckedChange={(v) => set({ stock: v ? "1" : null })} />
            <Label htmlFor="f-stock">In stock only</Label>
          </div>
          <div className="w-full space-y-1 sm:ml-auto sm:w-44">
            <Label htmlFor="f-sort" className="text-xs">Sort by</Label>
            <NativeSelect id="f-sort" className={fieldCls} value={params.get("sort") ?? "newest"}
              onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </NativeSelect>
          </div>
          {active && (
            <Button variant={dark ? "inverse" : "ghost"} size="sm" className="mb-1"
              onClick={() => set({ category: null, seller: null, district: null, min: null, max: null, stock: null })}>
              <X aria-hidden /> Clear filters
            </Button>
          )}
        </div>
      </div>
      <FilterResults>{children}</FilterResults>
    </PendingContext.Provider>
  );
}

function FilterResults({ children }: { children: React.ReactNode }) {
  const pending = useContext(PendingContext);
  return (
    <div aria-busy={pending} className={cn("transition-opacity duration-150", pending && "opacity-50")}>
      {children}
    </div>
  );
}
