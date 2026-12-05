import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, ClipboardList, Store } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm, VendorSignupForm } from "@/features/auth/signup-form";
import { signOutAction } from "@/features/auth/actions";
import { getSession } from "@/lib/auth/session";
import { homeFor } from "@/lib/supabase/proxy";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Create an account" };

const SELLER_STEPS = [
  { icon: ClipboardList, title: "Tell us about you and your business", body: "This page. About five minutes." },
  { icon: Store, title: "Add your logo and proof", body: "A logo, and a trade licence or a photo of your workshop or farm." },
  { icon: BadgeCheck, title: "We review and approve", body: "Once you are approved, you add your products." },
];

async function SignupContent({ searchParams }: { searchParams: Promise<{ role?: string; next?: string }> }) {
  const { role, next } = await searchParams;
  const session = await getSession();
  // Signed-in people go to their own area, except admins and customers who followed "Join as a vendor".
  if (session?.profile.role === "vendor") redirect("/vendor");
  if (session && role !== "vendor") redirect(homeFor(session.profile.role, null));

  if (role === "vendor") {
    if (session) {
      const account = { admin: "the admin account", vendor: "a seller account", customer: "a customer account" }[session.profile.role];
      return (
        <div className="mx-auto w-full max-w-xl px-4 py-16">
          <span className="mb-5 flex size-12 items-center justify-center rounded-md border border-ink">
            <Store className="size-5" aria-hidden />
          </span>
          <h1 className="text-4xl md:text-5xl">Open your store</h1>
          <p className="mt-4 text-lg text-ink-soft">
            You&apos;re logged in with <span className="font-medium break-all text-ink">{session.email}</span>, which is {account}.
            A store needs its own seller account, so log out first, then sign up as a vendor.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <form action={signOutAction}>
              <input type="hidden" name="then" value="vendor-signup" />
              <Button type="submit" size="lg">Log out and continue</Button>
            </form>
            <Button asChild variant="outline" size="lg">
              <Link href={homeFor(session.profile.role, null)}>Not now</Link>
            </Button>
          </div>
        </div>
      );
    }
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
