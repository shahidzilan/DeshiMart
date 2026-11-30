import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Privacy policy", description: `What ${siteConfig.name} collects about you and why.` };

// Written from what the site actually stores; the business should have it checked by a lawyer.
export default function PrivacyPage() {
  const name = siteConfig.name;
  return (
    <ProsePage title="Privacy policy" intro={`What ${name} collects about you, why, and who sees it.`}>
      <h2>What we collect</h2>
      <ul>
        <li>Your account: name, email address, phone number and password (stored scrambled, so nobody can read it).</li>
        <li>Your orders: what you bought, and the delivery name, phone, address and district you give at checkout.</li>
        <li>Your reviews: the rating and comment you write, shown with your first name and last initial.</li>
        <li>Sellers also give their business details, a logo and, if they choose, a proof document such as a trade licence.</li>
      </ul>
      <h2>Who sees it</h2>
      <ul>
        <li>A seller sees the delivery details and items of orders for their own products, so they can send them.</li>
        <li>Our team sees what it needs to run the marketplace and review stores. Proof documents are seen only by the seller and our team.</li>
        <li>We do not sell your information, and we do not show advertising.</li>
      </ul>
      <h2>Where it is kept</h2>
      <p>
        The site runs on Vercel, and your information is stored with Supabase. Both are well-known cloud services that keep it secure.
      </p>
      <h2>Cookies</h2>
      <p>
        We use cookies only to keep you logged in. A guest&apos;s cart is kept in their own browser until they log in.
      </p>
      <h2>Your choices</h2>
      <p>
        You can see your orders and reviews at any time, and edit or delete your reviews. To change your details or close your account,{" "}
        <Link href="/contact">contact us</Link>.
      </p>
    </ProsePage>
  );
}
