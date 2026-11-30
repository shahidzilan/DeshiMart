import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms of use", description: `The rules for buying and selling on ${siteConfig.name}.` };

// Plain-language terms written from how the site works; the business should have them checked by a lawyer.
export default function TermsPage() {
  const name = siteConfig.name;
  return (
    <ProsePage title="Terms of use" intro={`The rules for buying and selling on ${name}. By using the site you agree to them.`}>
      <h2>What {name} is</h2>
      <p>
        {name} is a marketplace. Each product is sold by an independent seller (a farmer, artisan or GI product owner) who runs their own
        store here. {name} reviews sellers before their store opens, runs the website and handles disputes, but the seller is responsible
        for the product, its description and sending it to you.
      </p>
      <h2>Buying</h2>
      <ul>
        <li>Prices are in Bangladeshi taka and include the item only, as shown at checkout.</li>
        <li>Payment is cash on delivery: you pay the courier when the parcel reaches you.</li>
        <li>An order with items from several stores arrives in separate parcels, one from each seller.</li>
        <li>You can cancel an order yourself while it is still pending. After a seller confirms it, contact us.</li>
        <li>Fresh farm products are perishable: check them when they arrive and tell us about any problem the same day.</li>
      </ul>
      <h2>Selling</h2>
      <ul>
        <li>Sellers must give true details about themselves, their business and their products.</li>
        <li>A product listed as a GI product must genuinely come from its stated district of origin.</li>
        <li>Sellers must keep stock up to date, and confirm, ship or cancel each order promptly.</li>
        <li>We may reject, hide or remove a product, and suspend a store, that breaks these rules.</li>
      </ul>
      <h2>Reviews</h2>
      <p>
        Only customers who received a product can review it. Reviews must be honest and about the product; we may remove reviews that are
        abusive, off-topic or include personal details.
      </p>
      <h2>Accounts</h2>
      <p>
        Keep your password private; you are responsible for what is done with your account. We may suspend accounts used for fraud,
        abuse or fake orders.
      </p>
      <h2>Questions</h2>
      <p>
        See <Link href="/contact">Contact us</Link>, and how we handle your information in our <Link href="/privacy">Privacy policy</Link>.
      </p>
    </ProsePage>
  );
}
