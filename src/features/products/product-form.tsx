"use client";

import { useActionState, useState } from "react";
import { Gem, Landmark, Sprout } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { ImageListUploader } from "@/components/uploaders";
import { DISTRICTS, UNITS } from "@/config/constants";
import { initialActionState } from "@/lib/action-result";
import { cn } from "@/lib/utils";
import type { CategorySlug, Product } from "@/types/db";
import { adminSaveProductAction } from "@/features/admin/actions";
import { saveProductAction } from "./actions";

const CATEGORY_OPTIONS: { value: CategorySlug; label: string; hint: string; icon: typeof Gem }[] = [
  { value: "handicraft", label: "Handicraft", hint: "Made by hand", icon: Gem },
  { value: "gi_product", label: "GI Product", hint: "Geographical Indication", icon: Landmark },
  { value: "fresh_farm", label: "Fresh Farm", hint: "Grown or raised", icon: Sprout },
];

export function ProductForm({
  product,
  categorySlug,
  storeDistrict,
  approvalRequired,
  admin,
}: {
  product?: Product | null;
  categorySlug?: CategorySlug;
  storeDistrict: string;
  approvalRequired: boolean;
  /** Admin panel: saves through the admin action; `stores` (new products only) adds a store picker. */
  admin?: { stores?: { id: string; name: string }[] };
}) {
  const action = (admin ? adminSaveProductAction : saveProductAction).bind(null, product?.id ?? null);
  const [state, formAction] = useActionState(action, initialActionState);
  const [category, setCategory] = useState<CategorySlug>(categorySlug ?? "handicraft");
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={formAction} className="space-y-8" noValidate>
      {admin?.stores && (
        <Field label="Store" htmlFor="store_id" error={fe?.store_id} hint="The product is listed in this store and its orders go to this seller.">
          <NativeSelect id="store_id" name="store_id" defaultValue="" {...errorProps("store_id", fe)}>
            <option value="" disabled>Choose a store</option>
            {admin.stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </NativeSelect>
        </Field>
      )}

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Category</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {CATEGORY_OPTIONS.map((o) => (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest",
                category === o.value ? "border-forest bg-forest text-paper" : "border-ink hover:bg-line"
              )}
            >
              <input type="radio" name="category" value={o.value} checked={category === o.value}
                onChange={() => setCategory(o.value)} className="sr-only" />
              <o.icon className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <span className="block font-medium">{o.label}</span>
                <span className="block text-sm opacity-80">{o.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Product name" htmlFor="name" error={fe?.name} className="sm:col-span-2">
          <Input id="name" name="name" defaultValue={product?.name} {...errorProps("name", fe)} />
        </Field>
        <Field label="Description" htmlFor="description" error={fe?.description} className="sm:col-span-2"
          hint="Materials, size, taste, how it was made or grown.">
          <Textarea id="description" name="description" rows={6} defaultValue={product?.description}
            {...errorProps("description", fe)} />
        </Field>
        <Field label="Price (BDT)" htmlFor="price" error={fe?.price}>
          <Input id="price" name="price" type="number" inputMode="decimal" min="1" step="0.01"
            defaultValue={product?.price} {...errorProps("price", fe)} />
        </Field>
        <Field label="Sold per" htmlFor="unit" error={fe?.unit}>
          <NativeSelect id="unit" name="unit" defaultValue={product?.unit ?? (category === "fresh_farm" ? "kg" : "piece")}>
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Stock" htmlFor="stock" error={fe?.stock} hint="How many units you can sell right now.">
          <Input id="stock" name="stock" type="number" inputMode="numeric" min="0" step="1"
            defaultValue={product?.stock ?? 0} {...errorProps("stock", fe)} />
        </Field>
        <Field label="Minimum order quantity" htmlFor="min_quantity" error={fe?.min_quantity}>
          <Input id="min_quantity" name="min_quantity" type="number" inputMode="numeric" min="1" step="1"
            defaultValue={product?.min_quantity ?? 1} {...errorProps("min_quantity", fe)} />
        </Field>
        <Field label={category === "gi_product" ? "Origin district (required)" : "Origin district"} htmlFor="origin_district"
          error={fe?.origin_district}>
          <NativeSelect id="origin_district" name="origin_district"
            defaultValue={product?.origin_district ?? storeDistrict} {...errorProps("origin_district", fe)}>
            <option value="">Not specified</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </NativeSelect>
        </Field>
        {category === "gi_product" && (
          <Field label="GI certificate or registration number (optional)" htmlFor="gi_certificate" error={fe?.gi_certificate}
            hint="Shown on the product page so buyers can check it.">
            <Input id="gi_certificate" name="gi_certificate" maxLength={60} defaultValue={product?.gi_certificate ?? ""}
              {...errorProps("gi_certificate", fe)} />
          </Field>
        )}
        {category === "fresh_farm" && (
          <Field label="Harvest date" htmlFor="harvest_date" error={fe?.harvest_date}
            hint='Shown to buyers as "Harvested today", "Harvested 2 days ago".'>
            <Input id="harvest_date" name="harvest_date" type="date" defaultValue={product?.harvest_date ?? ""}
              {...errorProps("harvest_date", fe)} />
          </Field>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Photos</p>
        <ImageListUploader name="images" defaultValue={product?.images ?? []} invalid={Boolean(fe?.images)} />
        {fe?.images && <p className="text-sm" role="alert">{fe.images}</p>}
      </div>

      <div className="flex items-center gap-2">
        <Checkbox id="is_active" name="is_active" defaultChecked={product?.is_active ?? true} />
        <Label htmlFor="is_active">{admin ? "Show this product in the store" : "Show this product in my store"}</Label>
      </div>

      {approvalRequired && (
        <p className="rounded-md border border-ink p-3 text-sm">
          New products, and changes to price, photos or description, are reviewed by the marketplace team before they go live.
        </p>
      )}

      <FormMessage state={state} />
      <SubmitButton pendingText="Saving...">{product ? "Save changes" : "Publish product"}</SubmitButton>
    </form>
  );
}
