import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

// Temporary holding page. The real entry page (Customer / Vendor choice) arrives in Phase 3.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-20 md:px-8">
      <p className="mb-4 text-sm font-medium tracking-wide text-forest uppercase">{siteConfig.name}</p>
      <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">{siteConfig.tagline}.</h1>
      <p className="mt-6 max-w-xl text-lg text-ink-soft">
        The marketplace is being built. Review the design system first.
      </p>
      <div className="mt-10">
        <Button asChild size="lg">
          <Link href="/styleguide">
            Open the style guide <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </main>
  );
}
