import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: `How to reach ${siteConfig.name}.` };

export default function ContactPage() {
  const { email, phone, hours } = siteConfig.contact;
  return (
    <ProsePage title="Contact us" intro="Questions about an order, a store or selling with us? Here is how to reach us.">
      <h2>Get in touch</h2>
      {email || phone ? (
        <ul>
          {email && (
            <li>
              Email: <a href={`mailto:${email}`}>{email}</a>
            </li>
          )}
          {phone && (
            <li>
              Phone: <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
              {hours ? `, ${hours}` : null}
            </li>
          )}
        </ul>
      ) : (
        <p>Our phone number and email address will be listed here shortly.</p>
      )}
      <h2>About an order</h2>
      <p>
        You can follow every order on <Link href="/orders">My orders</Link>. While an order is still pending you can cancel it there
        yourself. Once the seller has confirmed it, contact us with your order number (for example DM-001024).
      </p>
      <h2>Selling on {siteConfig.name}</h2>
      <p>
        To open a store, <Link href="/signup?role=vendor">join as a vendor</Link>. After you send your application, our team reviews it
        and you will see the result when you log in.
      </p>
    </ProsePage>
  );
}
