"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { DocumentUploader, SingleImageUploader } from "@/components/uploaders";
import { initialActionState } from "@/lib/action-result";
import type { Store } from "@/types/db";
import { BusinessFields, type BusinessDefaults } from "./business-fields";
import { saveStoreAction } from "./actions";

export function StoreForm({
  store,
  defaults,
  submitLabel,
}: {
  store?: Store | null;
  /** Prefill for a new application: the account, plus what the seller wrote at sign-up. */
  defaults?: BusinessDefaults & { owner_name?: string; phone?: string | null };
  submitLabel: string;
}) {
  const [state, action] = useActionState(saveStoreAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;
  const values = state.ok ? undefined : state.values;
  const text = (k: "owner_name" | "phone", fallback?: string | null) =>
    typeof values?.[k] === "string" ? (values[k] as string) : (fallback ?? "");

  return (
    <form action={action} className="space-y-10" noValidate>
      <section className="space-y-5">
        <h2 className="text-2xl">Your business</h2>
        <BusinessFields defaults={store ?? defaults} values={values} errors={fe} />
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl">Contact</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Owner name" htmlFor="owner_name" error={fe?.owner_name}>
            <Input id="owner_name" name="owner_name" autoComplete="name"
              defaultValue={text("owner_name", store?.owner_name ?? defaults?.owner_name)} {...errorProps("owner_name", fe)} />
          </Field>
          <Field label="Store phone" htmlFor="phone" error={fe?.phone} hint="We share it with customers who order from you.">
            <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX"
              defaultValue={text("phone", store?.phone ?? defaults?.phone)} {...errorProps("phone", fe)} />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl">Logo and proof</h2>
        <div className="space-y-2">
          <p className="text-sm font-medium">Logo</p>
          <SingleImageUploader name="logo_url" bucket="store-logos" defaultValue={store?.logo_url} label="Upload logo" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Verification document (optional)</p>
          <p className="text-sm text-ink-soft">
            A trade licence, NID or a photo of your workshop or farm. Only the marketplace team can see it.
          </p>
          <DocumentUploader name="document_url" defaultValue={store?.document_url} />
        </div>
      </section>

      <FormMessage state={state} />
      <SubmitButton pendingText="Saving...">{submitLabel}</SubmitButton>
    </form>
  );
}
