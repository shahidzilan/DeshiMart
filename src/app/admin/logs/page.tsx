import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LogList } from "@/features/admin/log-list";
import type { AdminLog } from "@/types/db";

export const metadata: Metadata = { title: "Audit log" };

async function Logs() {
  await requireRole("admin", "/admin/logs");
  const supabase = await createClient();
  const { data } = await supabase.from("admin_logs").select("*").order("created_at", { ascending: false }).limit(300);
  const logs = (data ?? []) as AdminLog[];
  const ids = [...new Set(logs.map((l) => l.admin_id).filter(Boolean))] as string[];
  const { data: admins } = ids.length ? await supabase.from("profiles").select("id, full_name").in("id", ids) : { data: [] };
  const names = Object.fromEntries(((admins ?? []) as { id: string; full_name: string }[]).map((a) => [a.id, a.full_name]));
  return <LogList logs={logs} adminNames={names} />;
}

export default function AdminLogsPage() {
  return (
    <>
      <PageTitle title="Audit log" description="Every admin action, newest first. Entries are written by the database and can't be edited." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Logs />
      </Suspense>
    </>
  );
}
