import Link from "next/link";
import { ArrowRight, ShoppingBasket, Store } from "lucide-react";

const choices = [
  {
    href: "/shop",
    icon: ShoppingBasket,
    title: "Join as a Customer",
    body: "Browse nakshi kantha, jamdani, Rajshahi mangoes and more, straight from the people who make and grow them.",
    cta: "Start shopping",
  },
  {
    href: "/signup?role=vendor",
    icon: Store,
    title: "Join as a Vendor",
    body: "Open your own store, list your products and receive orders from across Bangladesh. Every store is reviewed before it goes live.",
    cta: "Apply to sell",
  },
];

export default function EntryPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <h1 className="max-w-3xl text-5xl leading-[1.05] md:text-7xl">
        Handmade, home-grown, from every district.
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
        Handicrafts, Geographical Indication products and fresh farm goods from approved Bangladeshi
        vendors.
      </p>

      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {choices.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className={
              i === 0
                ? "group surface-forest flex min-h-72 flex-col justify-between rounded-md border border-forest bg-forest p-6 text-paper transition-colors duration-150 hover:border-ink hover:bg-ink md:p-8"
                : "group surface-ink flex min-h-72 flex-col justify-between rounded-md border border-ink bg-ink p-6 text-paper transition-colors duration-150 hover:border-forest hover:bg-forest md:p-8"
            }
          >
            <c.icon className="size-7" aria-hidden />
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
      </p>
    </div>
  );
}
