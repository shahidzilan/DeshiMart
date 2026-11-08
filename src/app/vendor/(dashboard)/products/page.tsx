import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { CircleCheck, ImageIcon, Package, Plus } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatPricePerUnit } from "@/lib/format";
import { LOW_STOCK_THRESHOLD } from "@/config/constants";
import { ActiveToggle, ProductRowActions } from "@/features/products/product-row-actions";
import type { Product } from "@/types/db";

export const metadata: Metadata = { title: "Your products" };

async function ProductsTable({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { store } = await requireApprovedVendor();
  const { saved } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, categories(name)")
    .eq("store_id", store.id)
    .order("created_at", { ascending: false });
  const products = (data ?? []) as (Product & { categories: { name: string } | null })[];

  return (
    <>
      {saved && (
        <p role="status" className="mb-6 flex items-center gap-2 rounded-md border border-forest p-3 text-sm text-forest">
          <CircleCheck className="size-4" aria-hidden /> Product saved.
        </p>
      )}
      {products.length === 0 ? (
        <EmptyState icon={Package} title="No products yet"
          description="Add your first product. Good photos and a clear description sell best."
          action={<Button asChild><Link href="/vendor/products/new"><Plus aria-hidden /> Add product</Link></Button>} />
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead className="hidden md:table-cell">Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead>Shown</TableHead>
                <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-sm border border-line-strong">
                        {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" /> :
                          <ImageIcon className="m-auto mt-4 size-4 text-ink/30" aria-hidden />}
                      </span>
                      <div className="min-w-0">
                        <p className="max-w-56 truncate font-medium">{p.name}</p>
                        <p className="text-xs text-ink-soft">{p.categories?.name}</p>
                        {p.status === "rejected" && p.rejection_reason && (
                          <p className="mt-1 max-w-56 text-xs whitespace-normal">Rejected: {p.rejection_reason}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden tabular-nums md:table-cell">{formatPricePerUnit(Number(p.price), p.unit)}</TableCell>
                  <TableCell className="tabular-nums">
                    <span className={p.stock <= LOW_STOCK_THRESHOLD ? "font-semibold" : undefined}>{p.stock}</span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {p.is_hidden_by_admin ? <StatusBadge status="hidden" /> : <StatusBadge status={p.status} />}
                  </TableCell>
                  <TableCell><ActiveToggle id={p.id} active={p.is_active} name={p.name} /></TableCell>
                  <TableCell><ProductRowActions id={p.id} name={p.name} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

export default function VendorProductsPage(props: PageProps<"/vendor/products">) {
  return (
    <>
      <PageTitle title="Products" description="Everything you sell. Toggle a product off to hide it without deleting it."
        actions={<Button asChild><Link href="/vendor/products/new"><Plus aria-hidden /> Add product</Link></Button>} />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ProductsTable searchParams={props.searchParams as Promise<{ saved?: string }>} />
      </Suspense>
    </>
  );
}
