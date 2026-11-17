import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/features/products/product-form";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct() {
  await requireRole("admin", "/admin/products/new");
  const supabase = await createClient();
  const { data } = await supabase.from("stores").select("id, name, status").order("name");
  // A store that is not approved yet keeps its products out of the shop until it is.
  const stores = (data ?? []).map((s) => ({ id: s.id, name: s.status === "approved" ? s.name : `${s.name} (${s.status})` }));
  return <ProductForm storeDistrict="" approvalRequired={false} admin={{ stores }} />;
}

export default function AdminNewProductPage() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Add a product" description="List a product in any store. It goes live at once, and the change is recorded in the audit log." />
      <Suspense fallback={<Skeleton className="h-[720px] w-full" />}>
        <NewProduct />
      </Suspense>
    </div>
  );
}
