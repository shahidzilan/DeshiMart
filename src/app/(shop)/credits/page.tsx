import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the stand-in photographs used on this site, and their licences.",
};

const LICENCE = { name: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/" };

/* Library stand-ins (Wikimedia Commons) on the shop page. Their licence asks for a credit, so it lives here. */
const PHOTOS = [
  {
    what: "Hands at a loom",
    where: "Shop page, Handicraft",
    author: "Alberto Buscató Vázquez",
    href: "https://commons.wikimedia.org/wiki/File:Hands_and_threads.jpg",
  },
  {
    what: "Honeybees on a hive frame",
    where: "Shop page, Fresh Farm",
    author: "Øyvind Holmstad",
    href: "https://commons.wikimedia.org/wiki/File:Honey_comb_frame_2017.jpg",
  },
];

export default function CreditsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 md:px-8 md:py-16">
      <h1 className="text-4xl md:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-[60ch] text-ink-soft">
        Some photographs are stand-ins from Wikimedia Commons until sellers add their own. Their licence asks us to name the photographer.
      </p>
      <ul className="mt-10 border-t border-ink">
        {PHOTOS.map((p) => (
          <li key={p.href} className="grid gap-1 border-b border-line-strong py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8">
            <div>
              <p className="font-medium">{p.what}</p>
              <p className="text-sm text-ink-soft">{p.where}</p>
            </div>
            <p className="text-ink-soft md:pt-0.5">
              <a className="underline underline-offset-2 hover:text-ink" href={p.href}>{p.author}</a>, Wikimedia Commons,{" "}
              <a className="whitespace-nowrap underline underline-offset-2 hover:text-ink" href={LICENCE.href}>{LICENCE.name}</a>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-ink-soft">
        Product photos from the demo stores are credited at the end of each product&apos;s description.
      </p>
    </div>
  );
}
