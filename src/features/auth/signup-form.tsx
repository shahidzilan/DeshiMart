"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ShoppingBasket, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { initialActionState } from "@/lib/action-result";
import { cn } from "@/lib/utils";
import { signUpAction } from "./actions";

export function SignupForm({ defaultRole, next }: { defaultRole: "customer" | "vendor"; next?: string }) {
  const [state, action] = useActionState(signUpAction, initialActionState);
  const [role, setRole] = useState(defaultRole);
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={action} className="space-y-5" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">I want to</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { value: "customer", label: "Shop", icon: ShoppingBasket },
              { value: "vendor", label: "Sell", icon: Store },
            ] as const
          ).map((o) => (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-3 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-forest",
                role === o.value ? "border-forest bg-forest text-paper" : "border-ink hover:bg-line"
              )}
            >
              <input
                type="radio"
                name="role"
                value={o.value}
                checked={role === o.value}
                onChange={() => setRole(o.value)}
                className="sr-only"
              />
              <o.icon className="size-4" aria-hidden />
              <span className="font-medium">{o.label}</span>
              <span className="sr-only">{o.value === "customer" ? "as a customer" : "as a vendor"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Full name" htmlFor="full_name" error={fe?.full_name}>
        <Input id="full_name" name="full_name" autoComplete="name" required {...errorProps("full_name", fe)} />
      </Field>
      <Field label="Email" htmlFor="email" error={fe?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" required {...errorProps("email", fe)} />
      </Field>
      <Field label="Mobile number" htmlFor="phone" error={fe?.phone} hint="Sellers use this to reach you about orders.">
        <Input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          required
          {...errorProps("phone", fe)}
        />
      </Field>
      <Field label="Password" htmlFor="password" error={fe?.password} hint="At least 8 characters.">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          {...errorProps("password", fe)}
        />
      </Field>

      <FormMessage state={state} />

      <SubmitButton className="w-full" pendingText="Creating account...">
        {role === "vendor" ? "Create account and apply" : "Create account"}
      </SubmitButton>

      <p className="text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-medium text-forest underline underline-offset-4">
          Log in
        </Link>
      </p>
    </form>
  );
}
