import Link from "next/link";
import { ArrowRight, ShoppingBasket, Store } from "lucide-react";
import { siteConfig } from "@/config/site";

const choices = [
  {
    href: "/signup?role=customer",
    icon: ShoppingBasket,
    kicker: "For shoppers",
    title: "Join as a Customer",
    body: "Buy nakshi kantha, jamdani, Rajshahi mangoes and more, straight from the people who make and grow them. Pay cash on delivery.",
    cta: "Start shopping",
  },
  {
    href: "/signup?role=vendor",
    icon: Store,
    kicker: "For makers and farmers",
    title: "Join as a Vendor",
    body: "Open your own store, list your products and receive orders from across Bangladesh. Every store is reviewed before it goes live.",
    cta: "Apply to sell",
  },
];

export default function EntryPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <p className="mb-4 text-sm font-medium tracking-wide text-forest uppercase">{siteConfig.name}</p>
      <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">
        Handmade, home-grown, from every district.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
        Handicrafts, Geographical Indication products and fresh farm goods from approved Bangladeshi
        vendors. How would you like to join?
      </p>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {choices.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className={
              i === 0
                ? "group flex min-h-72 flex-col justify-between rounded-md border border-ink p-6 transition-colors duration-150 hover:bg-ink hover:text-paper md:p-8"
                : "group surface-ink flex min-h-72 flex-col justify-between rounded-md border border-ink bg-ink p-6 text-paper transition-colors duration-150 hover:border-forest hover:bg-forest md:p-8"
            }
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium tracking-wide uppercase opacity-80">{c.kicker}</span>
              <c.icon className="size-7" aria-hidden />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl">{c.title}</h2>
              <p className="mt-3 max-w-md opacity-80">{c.body}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-medium underline-offset-4 group-hover:underline">
                {c.cta} <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <p className="mt-10 text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-forest underline underline-offset-4 hover:text-ink">
          Log in
        </Link>
        <span className="mx-2" aria-hidden>
          &middot;
        </span>
        <Link href="/shop" className="font-medium text-ink underline underline-offset-4 hover:text-forest">
          Just browse
        </Link>
      </p>
    </div>
  );
}
