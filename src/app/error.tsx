"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const notConfigured = /Supabase is not configured/.test(error.message);
  return (
    <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-20 md:px-8">
      <span className="mb-6 flex size-12 items-center justify-center rounded-md border border-ink">
        <TriangleAlert className="size-5" aria-hidden />
      </span>
      <h1 className="max-w-2xl text-4xl md:text-5xl">
        {notConfigured ? "The database isn't connected yet." : "Something went wrong."}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-soft">
        {notConfigured
          ? "Add your Supabase keys to .env.local (see docs/SETUP.md), then restart the server."
          : "Please try again. If it keeps happening, check your connection or come back in a few minutes."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={reset}>Try again</Button>
        <Button asChild size="lg" variant="outline"><Link href="/shop">Go to the shop</Link></Button>
      </div>
      {error.digest && <p className="mt-6 text-xs text-ink-soft">Reference: {error.digest}</p>}
    </main>
  );
}
