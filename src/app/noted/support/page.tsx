import type { Metadata } from "next";
import { socials } from "@/lib/content";

export const metadata: Metadata = { title: "Noted · Support" };

export default function NotedSupport() {
  return (
    <>
      <h1>Support</h1>
      <p>
        Email <a href={`mailto:${socials.email}?subject=Noted%20support`}>{socials.email}</a> and you&rsquo;ll
        usually hear back within a day.
      </p>
      <h2>Set up Back Tap logging</h2>
      <ul>
        <li>In the Shortcuts app, create a shortcut with the &ldquo;Log Expense&rdquo; action from Noted.</li>
        <li>Go to Settings → Accessibility → Touch → Back Tap → Double Tap and choose that shortcut.</li>
      </ul>
      <h2>Auto-log bank SMS</h2>
      <ul>
        <li>Shortcuts → Automation → + → Message, with &ldquo;Message contains: debited&rdquo;, set to Run Immediately.</li>
        <li>Add &ldquo;Log Expense from Bank SMS&rdquo; and pass it the Shortcut Input.</li>
      </ul>
      <h2>Restore Noted Pro</h2>
      <p>Open Noted → Settings → Restore Purchases while signed in with the Apple ID you bought it with.</p>
    </>
  );
}
