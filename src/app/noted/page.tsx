import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Noted. Log any spend in 3 seconds",
  description: "A fast, private expense tracker for iPhone. Back Tap, Siri, widgets and automatic bank SMS logging.",
};

export default function NotedHome() {
  return (
    <>
      <h1>Never wonder where your money went.</h1>
      <p>
        Noted is a fast, private expense tracker for iPhone. Double-tap the back of your phone, type the
        amount, pick a category. Done in about three seconds, without opening the app.
      </p>
      <ul>
        <li>Back Tap, Action Button, Control Center and Siri logging</li>
        <li>Automatic logging from bank and UPI SMS through Shortcuts, parsed on your device</li>
        <li>Monthly budget with a per-day allowance and a salary-day cycle</li>
        <li>Home Screen and Lock Screen widgets</li>
        <li>Noted Pro: insights, month-end projection and CSV export</li>
      </ul>
      <p>
        Questions? See <Link href="/noted/support">support</Link>.
      </p>
    </>
  );
}
