import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the stand-in photographs used on this site, and their licences.",
};

const BY_SA_4 = { name: "CC BY-SA 4.0", href: "https://creativecommons.org/licenses/by-sa/4.0/" };
const BY_SA_3 = { name: "CC BY-SA 3.0", href: "https://creativecommons.org/licenses/by-sa/3.0/" };

/* Library stand-ins (Wikimedia Commons) on the shop page. Their licence asks for a credit, so it lives here. */
const PHOTOS = [
  {
    what: "A nakshi kantha quilt",
    where: "Shop page, top",
    author: "Sufe",
    href: "https://commons.wikimedia.org/wiki/File:%E0%A6%A8%E0%A6%95%E0%A6%B6%E0%A7%80%E0%A6%95%E0%A6%BE%E0%A6%81%E0%A6%A5%E0%A6%BE_.jpg",
    licence: BY_SA_4,
    adapted: true,
  },
  {
    what: "Hands at a loom",
    where: "Shop page, Handicraft",
    author: "Alberto Buscató Vázquez",
    href: "https://commons.wikimedia.org/wiki/File:Hands_and_threads.jpg",
    licence: BY_SA_4,
  },
  {
    what: "A jamdani saree",
    where: "Shop page, GI products",
    author: "Aashaa",
    href: "https://commons.wikimedia.org/wiki/File:Jamdani_Saree_2014.jpg",
    licence: BY_SA_3,
  },
  {
    what: "Weaving jamdani on a loom",
    where: "Shop page, GI products band",
    author: "Wasiul Bahar",
    href: "https://commons.wikimedia.org/wiki/File:Weaving_jamdani_at_BSCIC_Jamdani_palli,_Narayanganj_74.jpg",
    licence: BY_SA_4,
  },
  {
    what: "Honeybees on a hive frame",
    where: "Shop page, Fresh farm",
    author: "Øyvind Holmstad",
    href: "https://commons.wikimedia.org/wiki/File:Honey_comb_frame_2017.jpg",
    licence: BY_SA_4,
  },
];

export default function CreditsPage() {
  return (
    <div className="wrap py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Photo credits</h1>
      <p className="mt-4 max-w-[60ch] text-ink-soft">
        The photographers behind the pictures on the shop page, with the licence each one is shared under.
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
              <a className="whitespace-nowrap underline underline-offset-2 hover:text-ink" href={p.licence.href}>{p.licence.name}</a>
              {p.adapted ? ", resized" : null}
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
