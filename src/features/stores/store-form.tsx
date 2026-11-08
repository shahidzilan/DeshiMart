"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/native-select";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { DocumentUploader, SingleImageUploader } from "@/components/uploaders";
import { DISTRICTS } from "@/config/constants";
import { initialActionState } from "@/lib/action-result";
import type { Store } from "@/types/db";
import { saveStoreAction } from "./actions";

export function StoreForm({
  store,
  defaults,
  submitLabel,
}: {
  store?: Store | null;
  defaults?: { owner_name?: string; phone?: string | null };
  submitLabel: string;
}) {
  const [state, action] = useActionState(saveStoreAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={action} className="space-y-6" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Store name" htmlFor="name" error={fe?.name} className="sm:col-span-2">
          <Input id="name" name="name" defaultValue={store?.name} placeholder="e.g. Jamalpur Stitch House" {...errorProps("name", fe)} />
        </Field>
        <Field label="Owner name" htmlFor="owner_name" error={fe?.owner_name}>
          <Input id="owner_name" name="owner_name" autoComplete="name"
            defaultValue={store?.owner_name ?? defaults?.owner_name} {...errorProps("owner_name", fe)} />
        </Field>
        <Field label="Phone" htmlFor="phone" error={fe?.phone}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder="01XXXXXXXXX"
            defaultValue={store?.phone ?? defaults?.phone ?? ""} {...errorProps("phone", fe)} />
        </Field>
        <Field label="District" htmlFor="district" error={fe?.district}>
          <NativeSelect id="district" name="district" defaultValue={store?.district ?? ""} {...errorProps("district", fe)}>
            <option value="" disabled>Choose a district</option>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </NativeSelect>
        </Field>
        <Field label="Full address" htmlFor="address" error={fe?.address}>
          <Input id="address" name="address" autoComplete="street-address" defaultValue={store?.address}
            placeholder="Village / road, upazila" {...errorProps("address", fe)} />
        </Field>
        <Field label="Short description" htmlFor="description" error={fe?.description}
          hint="What you make or grow, and how. 20 to 600 characters." className="sm:col-span-2">
          <Textarea id="description" name="description" rows={4} maxLength={600} defaultValue={store?.description}
            {...errorProps("description", fe)} />
        </Field>
      </div>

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

      <FormMessage state={state} />
      <SubmitButton pendingText="Saving...">{submitLabel}</SubmitButton>
    </form>
  );
}
