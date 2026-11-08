import type { Metadata } from "next";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Account suspended", robots: { index: false } };

export default function SuspendedPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16">
      <span className="mb-5 flex size-12 items-center justify-center rounded-md border border-ink">
        <Ban className="size-5" aria-hidden />
      </span>
      <h1 className="text-4xl md:text-5xl">Your account is suspended</h1>
      <p className="mt-4 text-lg text-ink-soft">
        You can&apos;t place orders or manage a store while your account is suspended. If you think this is a mistake,
        please contact the marketplace team.
      </p>
      <form action={signOutAction} className="mt-8">
        <Button type="submit" variant="outline" size="lg">Log out</Button>
      </form>
    </div>
  );
}
