"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowRight, MailCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { initialActionState, type FormValues } from "@/lib/action-result";
import { BusinessFields } from "@/features/stores/business-fields";
import { signUpAction, vendorSignUpAction } from "./actions";

function AccountFields({
  errors: fe,
  values,
  phoneHint,
}: {
  errors?: Record<string, string>;
  values?: FormValues;
  phoneHint: string;
}) {
  const v = (k: string) => (typeof values?.[k] === "string" ? (values[k] as string) : undefined);
  return (
    <>
      <Field label="Full name" htmlFor="full_name" error={fe?.full_name}>
        <Input id="full_name" name="full_name" autoComplete="name" required defaultValue={v("full_name")} {...errorProps("full_name", fe)} />
      </Field>
      <Field label="Email" htmlFor="email" error={fe?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={v("email")} {...errorProps("email", fe)} />
      </Field>
      <Field label="Mobile number" htmlFor="phone" error={fe?.phone} hint={phoneHint}>
        <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required
          defaultValue={v("phone")} {...errorProps("phone", fe)} />
      </Field>
      <Field label="Password" htmlFor="password" error={fe?.password} hint="At least 8 characters.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required {...errorProps("password", fe)} />
      </Field>
    </>
  );
}

function LoginLink({ next }: { next?: string }) {
  return (
    <p className="text-sm text-ink-soft">
      Already have an account?{" "}
      <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-medium text-forest underline underline-offset-4">
        Log in
      </Link>
    </p>
  );
}

/** After a sign-up that needs the email link: the form is replaced, so the result can't be missed. */
function SignupDone({ message }: { message: string }) {
  return (
    <div role="status" ref={(el) => el?.scrollIntoView({ block: "center" })} className="space-y-3 rounded-md border border-forest p-6">
      <MailCheck className="size-6 text-forest" aria-hidden />
      <h2 className="text-2xl">Check your email</h2>
      <p>{message}</p>
      <p className="text-sm text-ink-soft">No email after a few minutes? Look in your spam folder.</p>
    </div>
  );
}

/** Customers: just an account. */
export function SignupForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signUpAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;
  const values = state.ok ? undefined : state.values;
  if (state.ok && state.message) return <SignupDone message={state.message} />;

  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <AccountFields errors={fe} values={values} phoneHint="Sellers call this number about your delivery." />
      <FormMessage state={state} />
      <SubmitButton className="w-full" pendingText="Creating account...">Create account</SubmitButton>
      <LoginLink next={next} />
      <p className="border-t border-line pt-5 text-sm">
        <Link href="/signup?role=vendor" className="group inline-flex items-center gap-1.5 font-medium text-forest">
          <span className="draw-line">Want to sell? Open a store instead</span>
          <ArrowRight className="nudge-right size-4" aria-hidden />
        </Link>
      </p>
    </form>
  );
}

/** Sellers: the account plus the business, so the admin has something real to review. */
export function VendorSignupForm() {
  const [state, action] = useActionState(vendorSignUpAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;
  const values = state.ok ? undefined : state.values;
  if (state.ok && state.message) return <SignupDone message={state.message} />;

  return (
    <form action={action} className="space-y-10" noValidate>
      <section className="space-y-5">
        <h2 className="text-2xl">1. About you</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <AccountFields errors={fe} values={values} phoneHint="Customers and our team use this to reach you about orders." />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl">2. Your business</h2>
        <BusinessFields values={values} errors={fe} />
      </section>

      <div className="space-y-4">
        <p className="text-sm text-ink-soft">
          Next, you add a logo and, if you have one, a trade licence or a photo of your workshop. Then our team reviews your store before it goes live.
        </p>
        <FormMessage state={state} />
        <SubmitButton className="w-full sm:w-auto" pendingText="Creating account...">Create account and continue</SubmitButton>
        <LoginLink />
        <p className="text-sm">
          <Link href="/signup" className="font-medium text-forest underline underline-offset-4">Just want to shop? Create a customer account</Link>
        </p>
      </div>
    </form>
  );
}
