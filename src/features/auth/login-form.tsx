"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { initialActionState } from "@/lib/action-result";
import { signInAction } from "./actions";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(signInAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {notice && state.ok && (
        <p role="status" className="rounded-md border border-ink p-3 text-sm">
          {notice}
        </p>
      )}
      <Field label="Email" htmlFor="email" error={fe?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required {...errorProps("email", fe)} />
      </Field>
      <Field label="Password" htmlFor="password" error={fe?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          {...errorProps("password", fe)}
        />
      </Field>
      <p className="-mt-3 text-right text-sm">
        <Link href="/forgot-password" className="inline-block py-2 font-medium text-forest underline underline-offset-4">
          Forgot password?
        </Link>
      </p>
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Logging in...">
        Log in
      </SubmitButton>
      <p className="text-sm text-ink-soft">
        New here?{" "}
        <Link
          href={`/signup?role=customer${next ? `&next=${encodeURIComponent(next)}` : ""}`}
          className="font-medium text-forest underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
