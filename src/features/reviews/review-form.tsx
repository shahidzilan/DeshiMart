"use client";

import { useActionState, useState, useTransition } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { initialActionState } from "@/lib/action-result";
import { deleteReviewAction, saveReviewAction } from "./actions";

export function ReviewForm({
  productId,
  slug,
  mine,
}: {
  productId: string;
  slug: string;
  mine: { id: string; rating: number; comment: string } | null;
}) {
  const [state, formAction] = useActionState(saveReviewAction.bind(null, productId, slug), initialActionState);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [deleting, startDelete] = useTransition();
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">{mine ? "Your rating" : "Rate this product"}</legend>
        <div className="-ml-2 flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-sm p-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <Star className="size-7 text-forest" fill={n <= rating ? "currentColor" : "none"} strokeWidth={1.5} aria-hidden />
              <span className="sr-only">
                {n} star{n > 1 ? "s" : ""}
              </span>
            </label>
          ))}
        </div>
        {fe?.rating && (
          <p className="text-sm" role="alert">
            {fe.rating}
          </p>
        )}
      </fieldset>
      <Field label="Your review (optional)" htmlFor="comment" error={fe?.comment} hint="Quality, taste, size or packing: what should the next buyer know?">
        <Textarea id="comment" name="comment" rows={4} maxLength={1000} defaultValue={mine?.comment ?? ""} {...errorProps("comment", fe)} />
      </Field>
      <FormMessage state={state} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingText="Saving...">{mine ? "Update review" : "Post review"}</SubmitButton>
        {mine && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={deleting}
            onClick={() =>
              startDelete(async () => {
                const r = await deleteReviewAction(mine.id, slug);
                if (r.ok) toast.success(r.message);
                else toast.error(r.error);
              })
            }
          >
            Delete review
          </Button>
        )}
      </div>
    </form>
  );
}
