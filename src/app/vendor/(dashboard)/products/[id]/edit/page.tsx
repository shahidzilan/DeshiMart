import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireApprovedVendor } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/features/products/product-form";
import type { CategorySlug, Product } from "@/types/db";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { store } = await requireApprovedVendor();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data }, { data: approval }] = await Promise.all([
    supabase.from("products").select("*, categories(slug)").eq("id", id).eq("store_id", store.id).maybeSingle(),
    supabase.rpc("setting_bool", { p_key: "require_product_approval" }),
  ]);
  if (!data) notFound();
  const product = data as Product & { categories: { slug: CategorySlug } | null };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {product.is_hidden_by_admin ? <StatusBadge status="hidden" /> : <StatusBadge status={product.status} />}
        {product.status === "rejected" && product.rejection_reason && (
          <span className="text-sm">Reviewer note: {product.rejection_reason}</span>
        )}
      </div>
      <ProductForm
        product={{ ...product, price: Number(product.price) }}
        categorySlug={product.categories?.slug}
        storeDistrict={store.district}
        approvalRequired={Boolean(approval)}
      />
    </>
  );
}

export default function EditProductPage(props: PageProps<"/vendor/products/[id]/edit">) {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Edit product" />
      <Suspense fallback={<Skeleton className="h-[720px] w-full" />}>
        <EditProduct params={props.params} />
      </Suspense>
    </div>
  );
}
