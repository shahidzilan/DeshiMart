import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/login-form";
import { SignedInNotice } from "@/features/auth/signed-in-notice";
import { getSession } from "@/lib/auth/session";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Log in" };

async function LoginContent({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const session = await getSession();
  // Already logged in (often in another tab): say which account, rather than jumping to its home.
  if (session) return <SignedInNotice session={session} then="login" task="To log in with a different account, log out first." />;
  return (
    <LoginForm
      next={next}
      notice={error === "confirm" ? "That confirmation link is invalid or has expired. Please log in or sign up again." : undefined}
    />
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Welcome back</h1>
      <p className="mt-3 mb-8 text-ink-soft">Log in to your account.</p>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <LoginContent searchParams={props.searchParams as Promise<{ next?: string; error?: string }>} />
      </Suspense>
    </div>
  );
}
