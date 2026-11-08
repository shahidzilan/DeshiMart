"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { SingleImageUploader } from "@/components/uploaders";
import { initialActionState } from "@/lib/action-result";
import type { Category } from "@/types/db";
import { updateCategoryAction } from "./actions";

export function CategoryForm({ category }: { category: Category }) {
  const [state, action] = useActionState(updateCategoryAction.bind(null, category.id), initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;

  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message, { description: category.name });
  }, [state, category.name]);

  return (
    <form action={action} className="space-y-4 rounded-md border border-line-strong p-5" noValidate>
      <p className="text-xs tracking-wide text-ink-soft uppercase">slug: {category.slug}</p>
      <Field label="Name" htmlFor={`name-${category.id}`} error={fe?.name}>
        <Input id={`name-${category.id}`} name="name" defaultValue={category.name} {...errorProps("name", fe)} />
      </Field>
      <Field label="Description" htmlFor={`desc-${category.id}`} error={fe?.description}>
        <Textarea id={`desc-${category.id}`} name="description" rows={3} maxLength={400} defaultValue={category.description} />
      </Field>
      <div className="space-y-2">
        <p className="text-sm font-medium">Banner image</p>
        <SingleImageUploader name="banner_image_url" bucket="category-banners" defaultValue={category.banner_image_url}
          label="Upload banner" aspect="aspect-[4/3]" />
      </div>
      {!state.ok && <FormMessage state={state} />}
      <SubmitButton size="default">Save {category.name}</SubmitButton>
    </form>
  );
}
