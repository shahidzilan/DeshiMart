import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth/session";
import { getCategories } from "@/features/catalog/queries";
import { CategoryForm } from "@/features/admin/category-form";

export const metadata: Metadata = { title: "Categories" };

async function Categories() {
  await requireRole("admin", "/admin/categories");
  const categories = await getCategories();
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      {categories.map((c) => <CategoryForm key={c.id} category={c} />)}
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <>
      <PageTitle title="Categories" description="The three categories are fixed. You can change their names, descriptions and banner images." />
      <Suspense fallback={<div className="grid gap-6 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-96" />)}</div>}>
        <Categories />
      </Suspense>
    </>
  );
}
