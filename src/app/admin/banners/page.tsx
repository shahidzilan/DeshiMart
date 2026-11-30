import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { BannerForm } from "@/features/admin/banner-form";
import type { Banner } from "@/types/db";

export const metadata: Metadata = { title: "Homepage banners" };

async function Banners() {
  await requireRole("admin", "/admin/banners");
  const supabase = await createClient();
  const { data } = await supabase.from("banners").select("*").order("sort_order").order("created_at");
  const banners = (data ?? []) as Banner[];
  return (
    <div className="space-y-10">
      <section aria-labelledby="current-h" className="space-y-4">
        <h2 id="current-h" className="text-2xl">On the homepage ({banners.filter((b) => b.is_active).length} showing)</h2>
        {banners.length === 0 && <p className="text-ink-soft">No banners yet. Add one below.</p>}
        {banners.map((b) => (
          <BannerForm key={b.id} banner={b} />
        ))}
      </section>
      <section aria-labelledby="add-h" className="space-y-4">
        <h2 id="add-h" className="text-2xl">Add a banner</h2>
        <BannerForm />
      </section>
    </div>
  );
}

export default function AdminBannersPage() {
  return (
    <>
      <PageTitle
        title="Homepage banners"
        description="The slides at the top of the homepage. They change every 6 seconds, in the order below. Use a wide photo, about 1600 pixels across."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Banners />
      </Suspense>
    </>
  );
}
