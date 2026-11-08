import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <>
      <header className="border-b border-line-strong">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 md:px-8"><Logo /></div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-20 md:px-8">
        <span className="mb-6 flex size-12 items-center justify-center rounded-md border border-ink">
          <SearchX className="size-5" aria-hidden />
        </span>
        <p className="text-sm font-medium tracking-wide text-forest uppercase">404</p>
        <h1 className="mt-2 max-w-2xl text-5xl leading-[1.05] md:text-6xl">We couldn&apos;t find that page.</h1>
        <p className="mt-4 max-w-xl text-lg text-ink-soft">
          The product may have sold out, been removed, or the store may be closed for now.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/shop">Go to the shop</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/search">Search products</Link></Button>
        </div>
      </main>
    </>
  );
}
