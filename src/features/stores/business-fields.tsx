"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/native-select";
import { Field, errorProps } from "@/components/form";
import { BUSINESS_TYPES, BUSINESS_TYPE_LABEL, CATEGORY_LABEL, CATEGORY_SLUGS, DISTRICTS } from "@/config/constants";
import type { FormValues } from "@/lib/action-result";
import type { BusinessType, CategorySlug } from "@/types/db";
import { cn } from "@/lib/utils";

export type BusinessDefaults = {
  name?: string;
  business_type?: BusinessType;
  categories?: CategorySlug[];
  years_active?: number | null;
  district?: string;
  address?: string;
  description?: string;
  trade_licence?: string | null;
  social_url?: string | null;
};

const CATEGORY_HINT: Record<CategorySlug, string> = {
  handicraft: "Kantha, pottery, jute, bamboo, weaving",
  gi_product: "Jamdani, Shital Pati, Himsagar mango and other GI goods",
  fresh_farm: "Fruit, vegetables, honey, rice, fish",
};

/**
 * The seller's business details. Used on the seller sign-up form and in store settings,
 * so both always ask the same questions.
 */
export function BusinessFields({
  defaults,
  values,
  errors: fe,
}: {
  defaults?: BusinessDefaults;
  values?: FormValues;
  errors?: Record<string, string>;
}) {
  const text = (k: keyof BusinessDefaults) => {
    const v = values?.[k];
    if (typeof v === "string") return v;
    const d = defaults?.[k];
    return d === null || d === undefined ? "" : String(d);
  };
  const picked = new Set<string>(
    Array.isArray(values?.categories) ? values.categories : (defaults?.categories ?? [])
  );
  const catError = fe?.categories ?? fe?.["categories.0"];

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Store name" htmlFor="name" error={fe?.name} className="sm:col-span-2"
        hint="The name customers will see. You can change it later.">
        <Input id="name" name="name" defaultValue={text("name")} placeholder="e.g. Jamalpur Stitch House" {...errorProps("name", fe)} />
      </Field>

      <fieldset className="sm:col-span-2" aria-describedby={catError ? "categories-error" : undefined}>
        <legend className="mb-2 text-sm font-medium">What will you sell?</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {CATEGORY_SLUGS.map((slug) => (
            <label
              key={slug}
              className={cn(
                "flex cursor-pointer gap-3 rounded-md border border-ink p-3 transition-colors duration-150",
                "has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-paper",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-forest"
              )}
            >
              <input type="checkbox" name="categories" value={slug} defaultChecked={picked.has(slug)}
                className="mt-1 size-4 shrink-0 accent-paper" />
              <span>
                <span className="block font-medium">{CATEGORY_LABEL[slug]}</span>
                <span className="block text-sm opacity-80">{CATEGORY_HINT[slug]}</span>
              </span>
            </label>
          ))}
        </div>
        {catError && (
          <p id="categories-error" className="mt-2 text-sm" role="alert">{catError}</p>
        )}
      </fieldset>

      <Field label="What kind of seller are you?" htmlFor="business_type" error={fe?.business_type}>
        <NativeSelect id="business_type" name="business_type" defaultValue={text("business_type") || "individual"}
          {...errorProps("business_type", fe)}>
          {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{BUSINESS_TYPE_LABEL[t]}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Years making or growing (optional)" htmlFor="years_active" error={fe?.years_active}>
        <Input id="years_active" name="years_active" type="number" inputMode="numeric" min={0} max={80}
          defaultValue={text("years_active")} placeholder="e.g. 6" {...errorProps("years_active", fe)} />
      </Field>

      <Field label="District" htmlFor="district" error={fe?.district}>
        <NativeSelect id="district" name="district" defaultValue={text("district")} {...errorProps("district", fe)}>
          <option value="" disabled>Choose a district</option>
          {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </NativeSelect>
      </Field>
      <Field label="Workshop or farm address" htmlFor="address" error={fe?.address}>
        <Input id="address" name="address" autoComplete="street-address" defaultValue={text("address")}
          placeholder="Village / road, upazila" {...errorProps("address", fe)} />
      </Field>

      <Field label="About your business" htmlFor="description" error={fe?.description}
        hint="What you make or grow, how, and who does the work. 20 to 600 characters." className="sm:col-span-2">
        <Textarea id="description" name="description" rows={4} maxLength={600} defaultValue={text("description")}
          {...errorProps("description", fe)} />
      </Field>

      <Field label="Trade licence number (optional)" htmlFor="trade_licence" error={fe?.trade_licence}
        hint="If you have one. It helps us approve you faster.">
        <Input id="trade_licence" name="trade_licence" defaultValue={text("trade_licence")} {...errorProps("trade_licence", fe)} />
      </Field>
      <Field label="Facebook page or website (optional)" htmlFor="social_url" error={fe?.social_url}
        hint="Where we can see your work.">
        <Input id="social_url" name="social_url" inputMode="url" autoCapitalize="none" defaultValue={text("social_url")}
          placeholder="facebook.com/yourpage" {...errorProps("social_url", fe)} />
      </Field>
    </div>
  );
}
