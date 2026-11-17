import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/features/products/product-form";
import type { CategorySlug, Product } from "@/types/db";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireRole("admin", `/admin/products/${id}/edit`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from("products").select("*, categories(slug), stores(name, district)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const product = data as Product & { categories: { slug: CategorySlug } | null; stores: { name: string; district: string } | null };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        <span>
          Store: <span className="font-medium">{product.stores?.name}</span>
        </span>
        {product.is_hidden_by_admin ? <StatusBadge status="hidden" /> : <StatusBadge status={product.status} />}
      </div>
      <ProductForm
        product={{ ...product, price: Number(product.price) }}
        categorySlug={product.categories?.slug}
        storeDistrict={product.stores?.district ?? ""}
        approvalRequired={false}
        admin={{}}
      />
    </>
  );
}

export default function AdminEditProductPage(props: PageProps<"/admin/products/[id]/edit">) {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Edit product" description="Changes go live at once and are recorded in the audit log." />
      <Suspense fallback={<Skeleton className="h-[720px] w-full" />}>
        <EditProduct params={props.params} />
      </Suspense>
    </div>
  );
}
