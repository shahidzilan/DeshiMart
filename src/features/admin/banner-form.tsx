"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/native-select";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { SingleImageUploader } from "@/components/uploaders";
import { initialActionState } from "@/lib/action-result";
import type { Banner } from "@/types/db";
import { ConfirmAction } from "./confirm-action";
import { deleteBannerAction, saveBannerAction } from "./actions";

/** One homepage banner (banner) or the "add a banner" form (no banner). */
export function BannerForm({ banner }: { banner?: Banner }) {
  const [state, action] = useActionState(saveBannerAction.bind(null, banner?.id ?? null), initialActionState);
  const [added, setAdded] = useState(0);
  const fe = state.ok ? undefined : state.fieldErrors;
  const id = banner?.id ?? "new";

  useEffect(() => {
    if (!state.ok || !state.message) return;
    toast.success(state.message);
    // clear the "add" form (including its picture) once the banner is in the list
    if (!banner) setAdded((n) => n + 1); // eslint-disable-line react-hooks/set-state-in-effect
  }, [state, banner]);

  return (
    <form action={action} className="grid gap-5 rounded-md border border-line-strong p-5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" noValidate>
      <div key={added} className="space-y-2">
        <p className="text-sm font-medium">Picture</p>
        <SingleImageUploader name="image_url" bucket="category-banners" defaultValue={banner?.image_url} label="Upload picture" aspect="aspect-[4/3]" />
        {fe?.image_url && <p className="text-sm" role="alert">{fe.image_url}</p>}
      </div>
      <div key={`f${added}`} className="space-y-4">
        <Field label="Title" htmlFor={`title-${id}`} error={fe?.title}>
          <Input id={`title-${id}`} name="title" maxLength={80} defaultValue={banner?.title} {...errorProps("title", fe)} />
        </Field>
        <Field label="Text (optional)" htmlFor={`body-${id}`} error={fe?.body}>
          <Textarea id={`body-${id}`} name="body" rows={2} maxLength={200} defaultValue={banner?.body} {...errorProps("body", fe)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Button text" htmlFor={`label-${id}`} error={fe?.cta_label}>
            <Input id={`label-${id}`} name="cta_label" maxLength={30} defaultValue={banner?.cta_label} {...errorProps("cta_label", fe)} />
          </Field>
          <Field label="Button goes to" htmlFor={`href-${id}`} error={fe?.cta_href} hint="A page on this site, e.g. /category/fresh-farm">
            <Input id={`href-${id}`} name="cta_href" defaultValue={banner?.cta_href ?? "/"} {...errorProps("cta_href", fe)} />
          </Field>
          <Field label="Colour" htmlFor={`tone-${id}`}>
            <NativeSelect id={`tone-${id}`} name="tone" defaultValue={banner?.tone ?? "ink"}>
              <option value="ink">Black</option>
              <option value="forest">Green</option>
            </NativeSelect>
          </Field>
          <Field label="Order" htmlFor={`order-${id}`} hint="Lower numbers show first.">
            <Input id={`order-${id}`} name="sort_order" type="number" inputMode="numeric" min={0} max={99} defaultValue={banner?.sort_order ?? 0} />
          </Field>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox id={`active-${id}`} name="is_active" defaultChecked={banner?.is_active ?? true} />
          <Label htmlFor={`active-${id}`}>Show on the homepage</Label>
        </div>
        {!state.ok && <FormMessage state={state} />}
        <div className="flex flex-wrap gap-2">
          <SubmitButton size="default">{banner ? "Save banner" : "Add banner"}</SubmitButton>
          {banner && (
            <ConfirmAction
              label={<><Trash2 aria-hidden /> Delete</>}
              title={`Delete "${banner.title}"?`}
              description="It is removed from the homepage. This can't be undone."
              confirmLabel="Delete banner"
              variant="outline"
              run={() => deleteBannerAction(banner.id)}
            />
          )}
        </div>
      </div>
    </form>
  );
}
