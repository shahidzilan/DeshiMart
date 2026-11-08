import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Ban, Clock, PencilLine, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole, getMyStore } from "@/lib/auth/session";
import { STORE_STATUS_LABEL } from "@/config/constants";

export const metadata: Metadata = { title: "Store status" };

async function PendingContent() {
  await requireRole("vendor", "/vendor/pending");
  const store = await getMyStore();
  if (!store) redirect("/vendor/apply");
  if (store.status === "approved") redirect("/vendor");

  const view = {
    pending: {
      icon: Clock,
      title: "Your store is under review",
      body: "Thanks for applying. We check every application by hand, usually within two working days. Your dashboard unlocks as soon as the store is approved.",
    },
    rejected: {
      icon: XCircle,
      title: "Your application needs changes",
      body: "We couldn't approve your store yet. Read the note below, update your details and send it again.",
    },
    suspended: {
      icon: Ban,
      title: "Your store is suspended",
      body: "Your store and all its products are hidden from the marketplace. Please contact the marketplace team to resolve this.",
    },
  }[store.status];

  const Icon = view.icon;
  const submitted = new Date(store.resubmitted_at ?? store.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start gap-5">
        <span className="flex size-12 items-center justify-center rounded-md border border-ink">
          <Icon className="size-5" aria-hidden />
        </span>
        <h1 className="text-4xl md:text-5xl">{view.title}</h1>
        <p className="max-w-xl text-lg text-ink-soft">{view.body}</p>
      </div>

      {store.status === "rejected" && store.rejection_reason && (
        <div className="rounded-md border border-ink p-5">
          <p className="mb-1 text-sm font-medium tracking-wide uppercase">Note from the reviewer</p>
          <p>{store.rejection_reason}</p>
        </div>
      )}
      {store.status === "suspended" && store.suspension_reason && (
        <div className="rounded-md border border-ink p-5">
          <p className="mb-1 text-sm font-medium tracking-wide uppercase">Reason</p>
          <p>{store.suspension_reason}</p>
        </div>
      )}

      <dl className="grid gap-4 rounded-md border border-line-strong p-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-ink-soft">Store</dt>
          <dd className="font-heading text-xl">{store.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">Status</dt>
          <dd className="mt-1">
            <Badge variant={store.status === "pending" ? "outline" : "ink"}>{STORE_STATUS_LABEL[store.status]}</Badge>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">District</dt>
          <dd>{store.district}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">Submitted</dt>
          <dd>{submitted}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        {store.status === "rejected" && (
          <Button asChild size="lg">
            <Link href="/vendor/apply">
              <PencilLine aria-hidden /> Edit and resubmit
            </Link>
          </Button>
        )}
        <Button asChild variant="outline" size="lg">
          <Link href="/shop">Browse the marketplace</Link>
        </Button>
      </div>
    </div>
  );
}

export default function PendingPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <PendingContent />
    </Suspense>
  );
}
