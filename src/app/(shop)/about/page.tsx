import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About us",
  description: `${siteConfig.name} connects Bangladeshi farmers, artisans and GI producers directly with customers.`,
};

export default function AboutPage() {
  return (
    <ProsePage
      title={`About ${siteConfig.name}`}
      intro="An online marketplace where farmers, artisans and GI product owners sell directly to customers across Bangladesh."
    >
      <h2>Why we started</h2>
      <p>
        Bangladesh makes some of the finest handloom, handicraft and farm produce anywhere: Jamdani from Narayanganj, Rajshahi silk,
        Himsagar mangoes, Bogura doi. Yet most of the people who make and grow them sell through several middlemen, each taking a share,
        so the maker earns less and the buyer pays more. Buyers in the cities also find it hard to know whether a product is genuine and
        where it really comes from.
      </p>
      <h2>What we do</h2>
      <ul>
        <li>Any farmer, artisan or GI product owner can open their own store and list their products.</li>
        <li>Our team reviews every store, including its proof documents, before it opens.</li>
        <li>Customers browse by category, seller, district and price, order from several stores in one cart, and pay cash on delivery.</li>
        <li>Only customers who received a product can review it, so ratings come from real buyers.</li>
      </ul>
      <h2>Geographical Indication (GI) products</h2>
      <p>
        GI products are tied by law to the place that made them famous. Each GI listing on {siteConfig.name} shows its district of origin,
        and our team checks sellers&apos; claims before their store goes live.
      </p>
      <h2>Sell with us</h2>
      <p>
        If you make or grow something worth buying, <Link href="/signup?role=vendor">join as a vendor</Link>. It is free to apply.
      </p>
    </ProsePage>
  );
}
