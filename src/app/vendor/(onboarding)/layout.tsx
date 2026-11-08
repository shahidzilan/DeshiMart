import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { AccountMenu } from "@/components/account-menu";
import { Skeleton } from "@/components/ui/skeleton";

export default function VendorOnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line-strong">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-8">
          <Logo href="/shop" />
          <Suspense fallback={<Skeleton className="h-8 w-20" />}>
            <AccountMenu />
          </Suspense>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 md:py-16">
        {children}
      </main>
    </>
  );
}
