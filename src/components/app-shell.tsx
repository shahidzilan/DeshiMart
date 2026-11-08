import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { AccountMenu } from "@/components/account-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ShellNav, ShellNavStatic, type ShellNavItem } from "./shell-nav";

/** Dashboard frame used by the vendor and admin areas. */
export function AppShell({
  area,
  nav,
  children,
}: {
  area: string;
  nav: ShellNavItem[];
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line-strong bg-paper">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 md:px-8">
          <Logo href="/shop" />
          <span className="rounded-sm border border-ink px-2 py-0.5 text-xs font-medium tracking-wide uppercase">{area}</span>
          <div className="ml-auto">
            <Suspense fallback={<Skeleton className="h-8 w-20" />}>
              <AccountMenu />
            </Suspense>
          </div>
        </div>
        <div className="lg:hidden">
          <Suspense fallback={<ShellNavStatic items={nav} orientation="horizontal" />}>
            <ShellNav items={nav} orientation="horizontal" />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-10 px-4 md:px-8">
        <aside className="hidden w-52 shrink-0 py-8 lg:block">
          <Suspense fallback={<ShellNavStatic items={nav} orientation="vertical" />}>
            <ShellNav items={nav} orientation="vertical" />
          </Suspense>
        </aside>
        <main id="main" className="min-w-0 flex-1 py-8 pb-20">
          {children}
        </main>
      </div>
    </>
  );
}

export function PageTitle({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
