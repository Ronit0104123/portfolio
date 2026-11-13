import type { Metadata } from "next";
import { socials } from "@/lib/content";

export const metadata: Metadata = { title: "Noted · Privacy Policy" };

export default function NotedPrivacy() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>Last updated: 13 November 2026</p>
      <p>
        Noted (&ldquo;the app&rdquo;) is built so that your financial data stays on your iPhone. This policy
        explains what that means.
      </p>
      <h2>Data we collect</h2>
      <p>
        None. Noted has no account, no analytics SDK, no advertising and no tracking. We do not run servers
        that receive your expenses.
      </p>
      <h2>Data stored on your device</h2>
      <ul>
        <li>The expenses, income, categories, notes, budget and settings you enter are stored locally on your iPhone, in a container shared only with Noted&rsquo;s own widgets.</li>
        <li>If you use iCloud device backups, Apple may include this data in your backup under Apple&rsquo;s privacy policy.</li>
        <li>Deleting the app deletes this data. You can also delete all entries from Settings inside the app.</li>
      </ul>
      <h2>Bank SMS automation</h2>
      <p>
        If you set up the optional Shortcuts automation, iOS passes the text of matching messages to Noted. The
        app reads the amount and merchant on your device, saves an entry, and discards the message text. It
        never reads your inbox and nothing is uploaded.
      </p>
      <h2>Purchases</h2>
      <p>
        Purchases are processed by Apple. We receive no payment details, only confirmation from Apple that your
        Apple ID owns Noted Pro.
      </p>
      <h2>Children</h2>
      <p>Noted does not knowingly collect data from anyone, including children.</p>
      <h2>Changes and contact</h2>
      <p>
        If this policy changes, we will update this page and the date above. Questions:{" "}
        <a href={`mailto:${socials.email}?subject=Noted%20privacy`}>{socials.email}</a>.
      </p>
    </>
  );
}
