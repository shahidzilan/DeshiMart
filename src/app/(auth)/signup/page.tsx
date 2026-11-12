import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, ClipboardList, Store } from "lucide-react";
import { SignupForm, VendorSignupForm } from "@/features/auth/signup-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create an account" };

const SELLER_STEPS = [
  { icon: ClipboardList, title: "Tell us about you and your business", body: "This page. About five minutes." },
  { icon: Store, title: "Add your logo and proof", body: "A logo, and a trade licence or a photo of your workshop or farm." },
  { icon: BadgeCheck, title: "We review and approve", body: "Once you are approved, you add your products." },
];

async function SignupContent({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const { role, next } = await searchParams;

  if (role === "vendor") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12 md:px-8 md:py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <h1 className="text-4xl md:text-5xl">Open your store</h1>
            <p className="mt-3 text-ink-soft">Every store is checked by hand before it goes live, so customers can trust what they buy.</p>
            <ol className="mt-8 space-y-6 border-t border-line pt-6">
              {SELLER_STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md border border-ink">
                    <s.icon className="size-4" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-medium">Step {i + 1}: {s.title}</span>
                    <span className="block text-sm text-ink-soft">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <VendorSignupForm />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Create your account</h1>
      <p className="mt-3 mb-8 text-ink-soft">Your cart will be kept.</p>
      <SignupForm next={next} />
    </div>
  );
}

export default function SignupPage(props: PageProps<"/signup">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-12"><Skeleton className="h-[480px] w-full" /></div>}>
      <SignupContent searchParams={props.searchParams as Promise<{ role?: string; next?: string }>} />
    </Suspense>
  );
}
