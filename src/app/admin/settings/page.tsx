import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ApprovalSetting } from "@/features/admin/approval-setting";

export const metadata: Metadata = { title: "Settings" };

async function Settings() {
  await requireRole("admin", "/admin/settings");
  const supabase = await createClient();
  const { data } = await supabase.rpc("setting_bool", { p_key: "require_product_approval" });
  return <ApprovalSetting initial={Boolean(data)} />;
}

export default function AdminSettingsPage() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Settings" />
      <Suspense fallback={<Skeleton className="h-28 w-full" />}>
        <Settings />
      </Suspense>
    </div>
  );
}
