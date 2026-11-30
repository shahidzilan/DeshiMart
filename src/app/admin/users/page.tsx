import type { Metadata } from "next";
import { Suspense } from "react";
import { Users } from "lucide-react";
import { PageTitle } from "@/components/app-shell";
import { TabLinks } from "@/components/tab-links";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { cleanSearchTerm } from "@/features/catalog/search";
import { UserRemoveButton, UserSuspendButton } from "@/features/admin/moderation-buttons";
import type { Profile } from "@/types/db";

export const metadata: Metadata = { title: "Users" };

type SP = { role?: string; q?: string };
const TABS = [
  { key: "all", label: "All" },
  { key: "customer", label: "Customers" },
  { key: "vendor", label: "Vendors" },
  { key: "admin", label: "Admins" },
  { key: "suspended", label: "Suspended" },
] as const;

async function UsersTable({ searchParams }: { searchParams: Promise<SP> }) {
  const session = await requireRole("admin", "/admin/users");
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.role)?.key ?? "all";
  const term = cleanSearchTerm(sp.q);
  const supabase = await createClient();

  let q = supabase.from("profiles").select("*, stores!stores_owner_id_fkey(name, status)").order("created_at", { ascending: false }).limit(300);
  if (tab === "suspended") q = q.eq("is_suspended", true);
  else if (tab !== "all") q = q.eq("role", tab);
  if (term) q = q.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
  const { data } = await q;
  const users = (data ?? []) as (Profile & { stores: { name: string; status: string }[] | { name: string; status: string } | null })[];

  return (
    <>
      <form className="mb-4 flex max-w-md gap-2" role="search">
        <input type="hidden" name="role" value={tab} />
        <label htmlFor="admin-user-q" className="sr-only">Search users</label>
        <Input id="admin-user-q" name="q" defaultValue={term} placeholder="Search by name or phone" />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      <TabLinks active={tab} tabs={TABS.map((t) => ({ ...t, href: `/admin/users?role=${t.key}${term ? `&q=${encodeURIComponent(term)}` : ""}` }))} />
      {users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try another tab or search term." />
      ) : (
        <div className="rounded-md border border-line-strong">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden md:table-cell">Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const store = Array.isArray(u.stores) ? u.stores[0] : u.stores;
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <span className="font-medium">{u.full_name || "Unnamed"}</span>
                      {store && <span className="block text-xs text-ink-soft">{store.name} ({store.status})</span>}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{u.phone ?? "-"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={u.role === "admin" ? "ink" : "outline"} className="capitalize">{u.role}</Badge>
                        {u.is_suspended && <Badge variant="ink">Suspended</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-ink-soft md:table-cell">
                      {new Date(u.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </TableCell>
                    <TableCell className="text-right">
                      {u.role !== "admin" && u.id !== session.userId ? (
                        <div className="flex flex-wrap justify-end gap-1">
                          <UserSuspendButton userId={u.id} name={u.full_name || "this user"} suspended={u.is_suspended} />
                          {u.role === "customer" && <UserRemoveButton userId={u.id} name={u.full_name || "this customer"} />}
                        </div>
                      ) : (
                        <span className="text-xs text-ink-soft">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="mt-4 text-sm text-ink-soft">
        Roles can&apos;t be changed here. To make someone an admin, run the SQL in docs/SETUP.md in the Supabase SQL editor.
      </p>
    </>
  );
}

export default function AdminUsersPage(props: PageProps<"/admin/users">) {
  return (
    <>
      <PageTitle title="Users" description="Suspended users can't order or manage a store. Customers without orders can also be removed for good." />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <UsersTable searchParams={props.searchParams as Promise<SP>} />
      </Suspense>
    </>
  );
}
