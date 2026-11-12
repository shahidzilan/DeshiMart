import "server-only";
import type { z } from "zod";
import { AuthError } from "@/lib/auth/session";

import type { ActionResult, FormValues } from "@/lib/action-result";

export type { ActionResult };

/** Flatten zod issues into { field: firstMessage }. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function invalid(error: z.ZodError, values?: FormData): ActionResult<never> {
  return {
    ok: false,
    error: "Please fix the highlighted fields.",
    fieldErrors: fieldErrorsFrom(error),
    values: values ? formValues(values) : undefined,
  };
}

/** Copy a form back to the browser, leaving out passwords and uploads. */
export function formValues(formData: FormData): FormValues {
  const out: FormValues = {};
  for (const key of new Set(formData.keys())) {
    if (key === "password" || key.startsWith("$")) continue;
    const all = formData.getAll(key).filter((v): v is string => typeof v === "string");
    out[key] = key === "categories" ? all : (all[0] ?? "");
  }
  return out;
}

/** Turn thrown errors (auth, Postgres RAISE) into a friendly message. */
export function failure(e: unknown): ActionResult<never> {
  if (e instanceof AuthError) return { ok: false, error: e.message };
  const msg = errorMessage(e);
  return { ok: false, error: msg };
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object" && "message" in e && typeof e.message === "string") {
    const m = e.message;
    if (/duplicate key value/.test(m)) return "That name is already taken. Please try another.";
    if (/row-level security|permission denied|42501/.test(m)) return "You don't have permission to do that.";
    if (/violates check constraint/.test(m)) return "Some values are not allowed. Please check the form.";
    return m;
  }
  return "Something went wrong. Please try again.";
}
