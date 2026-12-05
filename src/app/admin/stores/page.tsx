import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Store as StoreIcon } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { TabLinks } from "@/components/tab-links";
import { StatusBadge } from "@/components/status-badge";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/auth/session";
import { StoreReviewButtons } from "@/features/admin/moderation-buttons";
import { createClient } from "@/lib/supabase/server";
import type { Store, StoreStatus } from "@/types/db";

export const metadata: Metadata = { title: "Stores" };

const TABS: { key: StoreStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "suspended", label: "Suspended" },
];

async function StoresTable({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireRole("admin", "/admin/stores");
  const { tab: raw } = await searchParams;
  const tab = TABS.find((t) => t.key === raw)?.key ?? "pending";
  const supabase = await createClient();

  const [{ data }, ...counts] = await Promise.all([
    supabase.from("stores").select("*").eq("status", tab).order(tab === "pending" ? "created_at" : "updated_at", { ascending: tab === "pending" }),
    ...TABS.map((t) => supabase.from("stores").select("id", { count: "exact", head: true }).eq("status", t.key)),
  ]);
  const stores = (data ?? []) as Store[];

  return (
    <>
      <TabLinks active={tab} tabs={TABS.map((t, i) => ({ ...t, href: `/admin/stores?tab=${t.key}`, count: counts[i].count ?? 0 }))} />
      {stores.length === 0 ? (
        <EmptyState icon={StoreIcon} title={`No ${tab} stores`}
          description={tab === "pending" ? "No applications are waiting. You're all caught up." : "Stores will be listed here when they reach this status."} />
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store</TableHead>
                <TableHead className="hidden md:table-cell">Owner</TableHead>
                <TableHead className="hidden sm:table-cell">District</TableHead>
                <TableHead className="hidden lg:table-cell">{tab === "pending" ? "Applied" : "Updated"}</TableHead>
                <TableHead className="text-right">{tab === "pending" ? "Review" : "Status"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stores.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>
                    <Link href={`/admin/stores/${s.id}`} className="flex items-center gap-3 font-medium hover:underline">
                      <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line-strong">
                        {s.logo_url ? <Image src={s.logo_url} alt="" fill sizes="36px" className="object-cover" /> : <StoreIcon className="size-4" aria-hidden />}
                      </span>
                      {s.name}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{s.owner_name}</TableCell>
                  <TableCell className="hidden sm:table-cell">{s.district}</TableCell>
                  <TableCell className="hidden text-ink-soft lg:table-cell">
                    {new Date(tab === "pending" ? (s.resubmitted_at ?? s.created_at) : s.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    {tab === "pending" && s.resubmitted_at && " (resubmitted)"}
                  </TableCell>
                  <TableCell className="text-right">
                    {/* Pending: decide right here; the store's page still has the full application. */}
                    {s.status === "pending" ? (
                      <div className="flex justify-end"><StoreReviewButtons storeId={s.id} status={s.status} name={s.name} /></div>
                    ) : (
                      <StatusBadge status={s.status} />
                    )}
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

export default function AdminStoresPage(props: PageProps<"/admin/stores">) {
  return (
    <>
      <PageTitle title="Stores" description="Review applications first. Approved stores are public; suspended ones are hidden with all their products." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <StoresTable searchParams={props.searchParams as Promise<{ tab?: string }>} />
      </Suspense>
    </>
  );
}
