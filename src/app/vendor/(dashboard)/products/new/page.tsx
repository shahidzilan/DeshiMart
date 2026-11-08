import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/features/products/product-form";

export const metadata: Metadata = { title: "Add product" };

async function NewProduct() {
  const { store } = await requireApprovedVendor();
  const supabase = await createClient();
  const { data } = await supabase.rpc("setting_bool", { p_key: "require_product_approval" });
  return <ProductForm storeDistrict={store.district} approvalRequired={Boolean(data)} />;
}

export default function NewProductPage() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Add a product" />
      <Suspense fallback={<Skeleton className="h-[720px] w-full" />}>
        <NewProduct />
      </Suspense>
    </div>
  );
}
