import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "@/features/auth/signup-form";
import { Skeleton } from "@/components/ui/skeleton";
import { PreviewNote } from "@/components/preview-notice";

export const metadata: Metadata = { title: "Create an account" };

async function SignupContent({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const { role, next } = await searchParams;
  const defaultRole = role === "vendor" ? "vendor" : "customer";
  return (
    <>
      <h1 className="text-4xl md:text-5xl">
        {defaultRole === "vendor" ? "Open your store" : "Create your account"}
      </h1>
      <p className="mt-3 mb-8 text-ink-soft">
        {defaultRole === "vendor"
          ? "Start with an account. Next, you'll tell us about your store so we can review it."
          : "You need an account to place orders and track them. Anything in your cart is kept."}
      </p>
      <PreviewNote>Creating accounts needs the database. You can look at this form, but it won&apos;t create an account until Supabase is connected.</PreviewNote>
      <SignupForm defaultRole={defaultRole} next={next} />
    </>
  );
}

export default function SignupPage(props: PageProps<"/signup">) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <Suspense fallback={<Skeleton className="h-[480px] w-full" />}>
        <SignupContent searchParams={props.searchParams as Promise<{ role?: string; next?: string }>} />
      </Suspense>
    </div>
  );
}
