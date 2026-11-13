import type { Metadata } from "next";
import { socials } from "@/lib/content";

export const metadata: Metadata = { title: "Noted · Terms of Use" };

export default function NotedTerms() {
  return (
    <>
      <h1>Terms of Use</h1>
      <p>Last updated: 13 November 2026</p>
      <p>
        Noted is licensed to you under Apple&rsquo;s{" "}
        <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">
          Standard Licensed Application End User License Agreement
        </a>
        , together with these terms.
      </p>
      <h2>Noted Pro</h2>
      <ul>
        <li>Noted Pro is offered as a monthly or yearly auto-renewing subscription, or as a one-time lifetime purchase. Prices are shown in the app before you buy.</li>
        <li>Payment is charged to your Apple ID when you confirm the purchase.</li>
        <li>Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the period ends.</li>
        <li>You can manage or cancel subscriptions in iOS Settings → your name → Subscriptions.</li>
        <li>Any unused part of a free trial is forfeited when you buy a subscription.</li>
        <li>Refunds are handled by Apple under its policies.</li>
      </ul>
      <h2>No financial advice</h2>
      <p>
        Noted helps you record and review your spending. It is not financial, tax or investment advice, and
        automatic SMS parsing can make mistakes, so check important entries.
      </p>
      <h2>Liability</h2>
      <p>
        The app is provided &ldquo;as is&rdquo;. To the extent permitted by law, we are not liable for any loss
        arising from its use, including loss of data stored on your device.
      </p>
      <h2>Contact</h2>
      <p>
        <a href={`mailto:${socials.email}?subject=Noted`}>{socials.email}</a>
      </p>
    </>
  );
}
