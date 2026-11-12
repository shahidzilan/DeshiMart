"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ChevronDown, MailCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { initialActionState, type ActionResult } from "@/lib/action-result";
import { requestPasswordResetAction, resetPasswordWithCodeAction, setNewPasswordAction } from "./password-actions";

function NewPasswordFields({ errors: fe }: { errors?: Record<string, string> }) {
  return (
    <>
      <Field label="New password" htmlFor="password" error={fe?.password} hint="At least 8 characters.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required {...errorProps("password", fe)} />
      </Field>
      <Field label="Type it again" htmlFor="confirm" error={fe?.confirm}>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required {...errorProps("confirm", fe)} />
      </Field>
    </>
  );
}

const initialRequest: ActionResult<{ email: string }> = { ok: true };

/** Forgot password: 1) email a code, 2) enter the code and a new password. */
export function ForgotPasswordFlow() {
  const [sent, request] = useActionState(requestPasswordResetAction, initialRequest);
  const [reset, submitReset] = useActionState(resetPasswordWithCodeAction, initialActionState);
  const [changeEmail, setChangeEmail] = useState(false);
  const email = sent.ok ? sent.data?.email : undefined;

  if (!email || changeEmail) {
    const fe = sent.ok ? undefined : sent.fieldErrors;
    const typed = !sent.ok && typeof sent.values?.email === "string" ? sent.values.email : undefined;
    return (
      <form action={(fd) => { setChangeEmail(false); request(fd); }} className="space-y-5" noValidate>
        <Field label="Email" htmlFor="email" error={fe?.email} hint="The email you used to create your account.">
          <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={typed ?? email}
            {...errorProps("email", fe)} />
        </Field>
        <FormMessage state={sent.ok ? { ok: true } : sent} />
        <SubmitButton className="w-full" pendingText="Sending...">Send reset email</SubmitButton>
        <BackToLogin />
      </form>
    );
  }

  const fe = reset.ok ? undefined : reset.fieldErrors;
  const typedCode = !reset.ok && typeof reset.values?.code === "string" ? reset.values.code : undefined;
  return (
    <div className="space-y-6">
      <div role="status" className="flex gap-3 rounded-md border border-forest p-4">
        <MailCheck className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />
        <p className="text-sm">
          If an account uses <span className="font-medium break-all">{email}</span>, we have sent it an email.{" "}
          {siteConfig.resetEmailHasCode
            ? "Type the code from it below."
            : "Open the link in it on this same phone or computer, and choose your new password."}{" "}
          It can take a minute to arrive; check your spam folder too.
        </p>
      </div>

      <details open={siteConfig.resetEmailHasCode || !reset.ok} className="group/code border-t border-line pt-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium [&::-webkit-details-marker]:hidden">
          {siteConfig.resetEmailHasCode ? "Enter your code" : "The email has a code instead?"}
          <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open/code:rotate-180" aria-hidden />
        </summary>
        <form action={submitReset} className="mt-4 space-y-5" noValidate>
          <input type="hidden" name="email" value={email} />
          <Field label="Code from the email" htmlFor="code" error={fe?.code}>
            <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12}
              className="font-medium tracking-[0.3em]" placeholder="123456" required defaultValue={typedCode} {...errorProps("code", fe)} />
          </Field>
          <NewPasswordFields errors={fe} />
          <FormMessage state={reset.ok ? reset : { ...reset, fieldErrors: undefined }} />
          <SubmitButton className="w-full" pendingText="Saving...">Set new password</SubmitButton>
        </form>
      </details>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5 text-sm">
        <form action={request}>
          <input type="hidden" name="email" value={email} />
          <SubmitButton variant="outline" size="sm" pendingText="Sending...">Send the email again</SubmitButton>
        </form>
        <Button type="button" variant="outline" size="sm" onClick={() => setChangeEmail(true)}>
          Use a different email
        </Button>
      </div>
    </div>
  );
}

/** After opening the link in the email (or when signed in): just the new password. */
export function SetPasswordForm() {
  const [state, action] = useActionState(setNewPasswordAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;
  return (
    <form action={action} className="space-y-5" noValidate>
      <NewPasswordFields errors={fe} />
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Saving...">Save new password</SubmitButton>
    </form>
  );
}

function BackToLogin() {
  return (
    <p className="text-sm text-ink-soft">
      Remembered it?{" "}
      <Link href="/login" className="font-medium text-forest underline underline-offset-4">Log in</Link>
    </p>
  );
}
