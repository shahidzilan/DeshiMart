import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ImageIcon, Package, Plus } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { TabLinks } from "@/components/tab-links";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatPricePerUnit } from "@/lib/format";
import { cleanSearchTerm } from "@/features/catalog/search";
import { ProductModerationButtons } from "@/features/admin/moderation-buttons";
import type { Product } from "@/types/db";

export const metadata: Metadata = { title: "Products" };

type SP = { tab?: string; q?: string; store?: string; saved?: string };
const TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "hidden", label: "Hidden" },
] as const;

async function ProductsTable({ searchParams }: { searchParams: Promise<SP> }) {
  await requireRole("admin", "/admin/products");
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab)?.key ?? "all";
  const term = cleanSearchTerm(sp.q);
  const supabase = await createClient();

  let q = supabase
    .from("products")
    .select("*, stores(name, slug, status), categories(name)")
    .order("updated_at", { ascending: false })
    .limit(200);
  if (tab === "hidden") q = q.eq("is_hidden_by_admin", true);
  else if (tab !== "all") q = q.eq("status", tab);
  if (term) q = q.ilike("name", `%${term}%`);
  if (sp.store && /^[0-9a-f-]{36}$/i.test(sp.store)) q = q.eq("store_id", sp.store);

  const [{ data }, { count: pendingCount }, { data: approval }] = await Promise.all([
    q,
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.rpc("setting_bool", { p_key: "require_product_approval" }),
  ]);
  const products = (data ?? []) as (Product & { stores: { name: string; slug: string; status: string } | null; categories: { name: string } | null })[];
  const qs = (t: string) => `/admin/products?tab=${t}${term ? `&q=${encodeURIComponent(term)}` : ""}${sp.store ? `&store=${sp.store}` : ""}`;

  return (
    <>
      {sp.saved && (
        <p role="status" className="mb-4 rounded-md border border-forest px-3 py-2 text-sm">
          Product saved.
        </p>
      )}
      <p className="mb-4 text-sm text-ink-soft">
        Product approval is <span className="font-medium text-ink">{approval ? "on" : "off"}</span>.{" "}
        <Link href="/admin/settings" className="underline">Change</Link>
      </p>
      <form className="mb-4 flex max-w-md gap-2" role="search">
        <input type="hidden" name="tab" value={tab} />
        {sp.store && <input type="hidden" name="store" value={sp.store} />}
        <label htmlFor="admin-product-q" className="sr-only">Search products</label>
        <Input id="admin-product-q" name="q" defaultValue={term} placeholder="Search by product name" />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      <TabLinks active={tab} tabs={TABS.map((t) => ({ ...t, href: qs(t.key), count: t.key === "pending" ? (pendingCount ?? 0) : undefined }))} />
      {products.length === 0 ? (
        <EmptyState icon={Package} title="No products here" description="Try another tab or search term." />
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="hidden md:table-cell">Store</TableHead>
                <TableHead className="hidden lg:table-cell">Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="relative size-11 shrink-0 overflow-hidden rounded-sm border border-line-strong">
                        {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" /> :
                          <ImageIcon className="m-auto mt-3.5 size-4 text-ink/30" aria-hidden />}
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-52 truncate font-medium">{p.name}</p>
                        <p className="text-xs text-ink-soft">{p.categories?.name} &middot; stock {p.stock}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {p.stores && <Link href={`/admin/products?store=${p.store_id}`} className="hover:underline">{p.stores.name}</Link>}
                    {p.stores?.status !== "approved" && <span className="block text-xs text-ink-soft">store {p.stores?.status}</span>}
                  </TableCell>
                  <TableCell className="hidden tabular-nums lg:table-cell">{formatPricePerUnit(Number(p.price), p.unit)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={p.status} />
                      {p.is_hidden_by_admin && <StatusBadge status="hidden" />}
                      {!p.is_active && <StatusBadge status="inactive" label="Off by vendor" />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-1">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/products/${p.id}/edit`}>Edit</Link>
                      </Button>
                      <ProductModerationButtons productId={p.id} name={p.name} status={p.status} hidden={p.is_hidden_by_admin} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

export default function AdminProductsPage(props: PageProps<"/admin/products">) {
  return (
    <>
      <PageTitle
        title="Products"
        description="Add or edit products for any store, hide anything that breaks the rules, and approve new products when approval is on."
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus aria-hidden />
              Add product
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ProductsTable searchParams={props.searchParams as Promise<SP>} />
      </Suspense>
    </>
  );
}
