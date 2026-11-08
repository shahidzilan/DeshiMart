import "server-only";
import type { z } from "zod";
import { AuthError } from "@/lib/auth/session";

import type { ActionResult } from "@/lib/action-result";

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

export function invalid(error: z.ZodError): ActionResult<never> {
  return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(error) };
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
