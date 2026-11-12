import type { Metadata } from "next";
import { Suspense } from "react";
import { CircleAlert } from "lucide-react";
import { requireRole, getMyStore } from "@/lib/auth/session";
import { StoreForm } from "@/features/stores/store-form";
import { Skeleton } from "@/components/ui/skeleton";
import { businessSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Apply to sell" };

async function ApplyContent() {
  const session = await requireRole("vendor", "/vendor/apply");
  const store = await getMyStore();
  const resubmitting = store?.status === "rejected";
  // What they wrote on the seller sign-up form, checked again before we show it.
  const draft = businessSchema.partial().safeParse(session.metadata.store_draft ?? {});
  const fromSignup = !store && draft.success && Boolean(draft.data.name);

  return (
    <>
      <p className="mb-3 text-sm font-medium text-forest">
        {resubmitting ? "Resubmit application" : "Step 2 of 2"}
      </p>
      <h1 className="text-4xl md:text-5xl">{resubmitting ? "Update your store" : fromSignup ? "Add your logo and send" : "Tell us about your store"}</h1>
      <p className="mt-3 mb-8 text-ink-soft">
        {fromSignup
          ? "We filled in what you told us. Add your logo and, if you have one, a trade licence or a photo of your workshop or farm, then send it."
          : "We review every store by hand before it goes live. Clear details and a good logo help us approve you faster."}
      </p>
      {resubmitting && store.rejection_reason && (
        <div className="mb-8 flex gap-3 rounded-md border border-ink p-4">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-medium">What needs to change</p>
            <p className="text-ink-soft">{store.rejection_reason}</p>
          </div>
        </div>
      )}
      <StoreForm
        store={store}
        defaults={{
          ...(draft.success ? draft.data : {}),
          owner_name: session.profile.full_name,
          phone: session.profile.phone,
        }}
        submitLabel={resubmitting ? "Resubmit for review" : "Submit application"}
      />
    </>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] w-full" />}>
      <ApplyContent />
    </Suspense>
  );
}
