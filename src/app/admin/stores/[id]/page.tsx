import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText, Store as StoreIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { StoreReviewButtons } from "@/features/admin/moderation-buttons";
import { BUSINESS_TYPE_LABEL, CATEGORY_LABEL } from "@/config/constants";
import type { Profile, Store } from "@/types/db";

export const metadata: Metadata = { title: "Store application" };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

async function StoreDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("admin", `/admin/stores/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const store = data as Store;

  const [{ data: owner }, { count: productCount }, signed] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", store.owner_id).maybeSingle<Profile>(),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("store_id", store.id),
    store.document_url
      ? supabase.storage.from("vendor-documents").createSignedUrl(store.document_url, 600)
      : Promise.resolve({ data: null }),
  ]);
  const docUrl = signed.data?.signedUrl ?? null;
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "-");

  return (
    <>
      <Button asChild variant="link" className="mb-6"><Link href={`/admin/stores?tab=${store.status}`}><ArrowLeft aria-hidden /> Back to stores</Link></Button>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-4">
          <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-ink">
            {store.logo_url ? <Image src={store.logo_url} alt={`${store.name} logo`} fill sizes="80px" className="object-cover" /> : <StoreIcon className="size-6" aria-hidden />}
          </span>
          <div>
            <h1 className="text-3xl md:text-4xl">{store.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={store.status} />
              {store.status === "approved" && (
                <Link href={`/store/${store.slug}`} className="inline-flex items-center gap-1 text-sm text-forest hover:underline">
                  Public page <ExternalLink className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </div>
        <StoreReviewButtons storeId={store.id} status={store.status} name={store.name} />
      </div>

      {store.status === "rejected" && store.rejection_reason && (
        <p className="mb-6 rounded-md border border-ink p-4"><span className="font-medium">Rejection reason:</span> {store.rejection_reason}</p>
      )}
      {store.status === "suspended" && store.suspension_reason && (
        <p className="mb-6 rounded-md border border-ink p-4"><span className="font-medium">Suspension reason:</span> {store.suspension_reason}</p>
      )}

      <div className="grid gap-10 xl:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="mb-2 text-2xl">Application</h2>
          <dl className="divide-y divide-line border-y border-line">
            <Row label="Sells">
              {store.categories?.length ? store.categories.map((c) => CATEGORY_LABEL[c]).join(", ") : <span className="text-ink-soft">Not given</span>}
            </Row>
            <Row label="Kind of seller">{BUSINESS_TYPE_LABEL[store.business_type] ?? "-"}</Row>
            <Row label="Years active">{store.years_active ?? <span className="text-ink-soft">Not given</span>}</Row>
            <Row label="Owner name">{store.owner_name}</Row>
            <Row label="Phone"><a href={`tel:${store.phone}`} className="underline">{store.phone}</a></Row>
            <Row label="District">{store.district}</Row>
            <Row label="Address">{store.address}</Row>
            <Row label="Description"><p className="leading-relaxed whitespace-pre-line">{store.description}</p></Row>
            <Row label="Trade licence">{store.trade_licence ?? <span className="text-ink-soft">Not given</span>}</Row>
            <Row label="Facebook or website">
              {store.social_url ? (
                <a href={store.social_url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 break-all text-forest underline">
                  {store.social_url.replace("https://", "")} <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                </a>
              ) : <span className="text-ink-soft">Not given</span>}
            </Row>
            <Row label="Verification document">
              {docUrl ? (
                <a href={docUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-forest underline">
                  <FileText className="size-4" aria-hidden /> Open document (link valid 10 minutes)
                </a>
              ) : (
                <span className="text-ink-soft">Not provided</span>
              )}
            </Row>
            <Row label="Applied">{fmt(store.created_at)}</Row>
            {store.resubmitted_at && <Row label="Resubmitted">{fmt(store.resubmitted_at)}</Row>}
            {store.approved_at && <Row label="Approved">{fmt(store.approved_at)}</Row>}
          </dl>
        </section>
        <aside>
          <h2 className="mb-2 text-2xl">Account</h2>
          <dl className="divide-y divide-line border-y border-line">
            <Row label="Name">{owner?.full_name ?? "-"}</Row>
            <Row label="Account phone">{owner?.phone ?? "-"}</Row>
            <Row label="Account status">{owner?.is_suspended ? "Suspended" : "Active"}</Row>
            <Row label="Products">
              <Link href={`/admin/products?store=${store.id}`} className="underline">{productCount ?? 0}</Link>
            </Row>
          </dl>
        </aside>
      </div>
    </>
  );
}

export default function AdminStorePage(props: PageProps<"/admin/stores/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[560px] w-full" />}>
      <StoreDetail params={props.params} />
    </Suspense>
  );
}
