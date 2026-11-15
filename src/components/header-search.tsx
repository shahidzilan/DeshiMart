"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImageIcon, Loader2, Search, X } from "lucide-react";
import { formatPricePerUnit, type Unit } from "@/lib/format";
import type { SearchHit } from "@/features/catalog/search";
import { cn } from "@/lib/utils";

export function HeaderSearch({ className, showLabel, initial = "", autoFocus }: { className?: string; showLabel?: boolean; initial?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const listId = useId();
  const inputId = useId();
  const [q, setQ] = useState(initial);
  // Results are tagged with the term they belong to, so loading/empty states are derived.
  const [fetched, setFetched] = useState<{ term: string; results: SearchHit[] }>({ term: "", results: [] });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  const term = q.trim();
  const results = term.length >= 2 && fetched.term === term ? fetched.results : [];
  const loading = term.length >= 2 && fetched.term !== term;

  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        const json = (await res.json()) as { results: SearchHit[] };
        setFetched({ term, results: json.results });
        setActive(-1);
      } catch {
        if (!ctrl.signal.aborted) setFetched({ term, results: [] });
      }
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const showPanel = open && term.length >= 2;

  return (
    <div ref={boxRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && results[active]) go(`/product/${results[active].slug}`);
          else if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
      >
        <label htmlFor={inputId} className={showLabel ? "mb-2 block text-sm font-medium" : "sr-only"}>
          Search products
        </label>
        <span className="relative block">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
        <input
          id={inputId}
          type="search"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder="Search kantha, jamdani, mango..."
          className={cn(showLabel ? "h-12 text-base" : "h-10 md:text-sm", "w-full rounded-md border border-ink bg-paper pr-9 pl-9 text-base outline-none placeholder:text-ink-soft [&::-webkit-search-cancel-button]:hidden")}
          value={q}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => Math.min(results.length - 1, i + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => Math.max(-1, i - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        {loading ? (
          <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin" aria-hidden />
        ) : q ? (
          <button
            type="button"
            className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center"
            onClick={() => setQ("")}
            aria-label="Clear search"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
        </span>
      </form>

      {showPanel && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1 rounded-md border border-ink bg-paper">
          <ul id={listId} role="listbox" aria-label="Search results" className="max-h-96 overflow-y-auto py-1">
            {results.map((r, i) => (
              <li
                key={r.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={cn(
                  "flex cursor-pointer items-center gap-3 px-3 py-2",
                  i === active ? "bg-forest text-paper" : "hover:bg-line"
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  go(`/product/${r.slug}`);
                }}
                onMouseEnter={() => setActive(i)}
              >
                <span className="relative size-10 shrink-0 overflow-hidden rounded-sm border border-line-strong bg-paper">
                  {r.image ? (
                    <Image src={r.image} alt="" fill sizes="40px" className="object-cover" />
                  ) : (
                    <ImageIcon className="m-auto mt-2.5 size-4 text-ink/30" aria-hidden />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{r.name}</span>
                  <span className={cn("block truncate text-xs", i === active ? "text-paper/80" : "text-ink-soft")}>
                    {r.storeName}
                  </span>
                </span>
                <span className="shrink-0 text-sm tabular-nums">{formatPricePerUnit(r.price, r.unit as Unit)}</span>
              </li>
            ))}
            {!loading && results.length === 0 && (
              <li className="px-3 py-3 text-sm text-ink-soft">No products match &ldquo;{q.trim()}&rdquo;.</li>
            )}
          </ul>
          {results.length > 0 && (
            <button
              type="button"
              className="w-full truncate border-t border-line px-3 py-2 text-left text-sm text-forest hover:underline"
              onMouseDown={(e) => {
                e.preventDefault();
                go(`/search?q=${encodeURIComponent(q.trim())}`);
              }}
            >
              See all results for &ldquo;{q.trim()}&rdquo;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
