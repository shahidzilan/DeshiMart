"use client";

import { useFormStatus } from "react-dom";
import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/action-result";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="flex items-center gap-1.5 text-sm" role="alert">
          <CircleAlert className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

/** Shows the action's top-level error or success message. */
export function FormMessage({ state }: { state: ActionResult<unknown> }) {
  if (!state.ok) {
    return (
      <div role="alert" className="flex items-start gap-2 rounded-md border border-ink p-3 text-sm">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{state.error}</span>
      </div>
    );
  }
  if (state.message) {
    return (
      <div role="status" className="flex items-start gap-2 rounded-md border border-forest p-3 text-sm text-forest">
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{state.message}</span>
      </div>
    );
  }
  return null;
}

export function SubmitButton({
  children,
  pendingText,
  className,
  variant,
  size = "lg",
  disabled,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
  variant?: "default" | "outline" | "destructive";
  size?: "default" | "lg" | "sm";
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size={size} variant={variant} disabled={pending || disabled} className={className}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending ? (pendingText ?? "Saving...") : children}
    </Button>
  );
}

/** Helper for aria attributes on inputs with possible errors. */
export function errorProps(name: string, errors?: Record<string, string>) {
  const has = Boolean(errors?.[name]);
  return {
    "aria-invalid": has || undefined,
    "aria-describedby": has ? `${name}-error` : undefined,
  } as const;
}
