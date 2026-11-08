"use client";

import { useActionState } from "react";
import { Banknote } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/native-select";
import { Field, FormMessage, SubmitButton, errorProps } from "@/components/form";
import { DISTRICTS } from "@/config/constants";
import { initialActionState } from "@/lib/action-result";
import { formatBDT } from "@/lib/format";
import { placeOrderAction } from "./actions";

export function CheckoutForm({
  defaults,
  total,
  paymentMethods,
}: {
  defaults: { name: string; phone: string };
  total: number;
  paymentMethods: { method: string; label: string; description: string }[];
}) {
  const [state, action] = useActionState(placeOrderAction, initialActionState);
  const fe = state.ok ? undefined : state.fieldErrors;

  return (
    <form action={action} className="space-y-8" noValidate>
      <section className="space-y-5">
        <h2 className="text-2xl">Delivery details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="name" error={fe?.name}>
            <Input id="name" name="name" autoComplete="name" defaultValue={defaults.name} {...errorProps("name", fe)} />
          </Field>
          <Field label="Mobile number" htmlFor="phone" error={fe?.phone} hint="The delivery person will call this number.">
            <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX"
              defaultValue={defaults.phone} {...errorProps("phone", fe)} />
          </Field>
          <Field label="District" htmlFor="district" error={fe?.district}>
            <NativeSelect id="district" name="district" defaultValue="" {...errorProps("district", fe)}>
              <option value="" disabled>Choose a district</option>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </NativeSelect>
          </Field>
          <Field label="Full address" htmlFor="address" error={fe?.address}>
            <Input id="address" name="address" autoComplete="street-address" placeholder="House, road, area"
              {...errorProps("address", fe)} />
          </Field>
          <Field label="Note for the vendor (optional)" htmlFor="note" className="sm:col-span-2">
            <Textarea id="note" name="note" rows={2} maxLength={300} placeholder="Landmark, best time to call..." />
          </Field>
        </div>
      </section>

      <fieldset className="space-y-3">
        <legend className="mb-3 font-heading text-2xl">Payment</legend>
        {paymentMethods.map((m, i) => (
          <label key={m.method} className="flex cursor-pointer items-start gap-3 rounded-md border border-forest p-4">
            <input type="radio" name="payment_method" value={m.method} defaultChecked={i === 0} className="mt-1 accent-forest" />
            <Banknote className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />
            <span>
              <span className="block font-medium">{m.label}</span>
              <span className="block text-sm text-ink-soft">{m.description}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <FormMessage state={state} />
      <SubmitButton className="w-full sm:w-auto" pendingText="Placing order...">
        Place order &middot; {formatBDT(total)}
      </SubmitButton>
    </form>
  );
}
