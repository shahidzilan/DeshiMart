import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getSession } from "@/lib/auth/session";
import { SetPasswordForm } from "@/features/auth/password-forms";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Choose a new password" };

/** Where the link in the reset email lands (it signs the person in first). */
async function ResetContent() {
  const session = await getSession();
  if (!session) {
    return (
      <>
        <h1 className="text-4xl md:text-5xl">This link has expired</h1>
        <p className="mt-3 mb-8 text-ink-soft">Reset links work once and only for a short time. Ask for a new code.</p>
        <Button asChild><Link href="/forgot-password">Send me a new code</Link></Button>
      </>
    );
  }
  return (
    <>
      <h1 className="text-4xl md:text-5xl">Choose a new password</h1>
      <p className="mt-3 mb-8 text-ink-soft">
        For <span className="font-medium break-all text-ink">{session.email}</span>.
      </p>
      <SetPasswordForm />
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <ResetContent />
      </Suspense>
    </div>
  );
}
