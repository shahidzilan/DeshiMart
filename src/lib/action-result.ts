// Shared by server actions and the client forms that call them.
export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string>; values?: FormValues };

/** What the person typed, sent back so a long form keeps it after an error (never passwords). */
export type FormValues = Record<string, string | string[]>;

export const initialActionState: ActionResult = { ok: true };
