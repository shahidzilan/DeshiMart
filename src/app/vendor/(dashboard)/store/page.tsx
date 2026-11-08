import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { StoreForm } from "@/features/stores/store-form";

export const metadata: Metadata = { title: "Store settings" };

async function StoreSettings() {
  const { store } = await requireApprovedVendor();
  return (
    <>
      <PageTitle
        title="Store details"
        description="This is what customers see on your public store page."
        actions={
          <Button asChild variant="outline">
            <Link href={`/store/${store.slug}`}>
              View public page <ExternalLink aria-hidden />
            </Link>
          </Button>
        }
      />
      <StoreForm store={store} submitLabel="Save store details" />
    </>
  );
}

export default function VendorStorePage() {
  return (
    <div className="max-w-3xl">
      <Suspense fallback={<Skeleton className="h-[640px] w-full" />}>
        <StoreSettings />
      </Suspense>
    </div>
  );
}
