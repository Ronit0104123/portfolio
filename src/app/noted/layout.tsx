import Link from "next/link";

export default function NotedLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16 sm:px-6">
      <Link href="/noted" className="font-mono text-sm text-accent hover:underline">
        Noted.
      </Link>
      <article className="mt-6 space-y-5 leading-relaxed text-text-muted [&_h1]:font-serif [&_h1]:text-4xl [&_h1]:text-text [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-text [&_a]:text-accent [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
        {children}
      </article>
      <nav className="mt-16 flex gap-6 border-t border-border pt-6 font-mono text-xs text-text-dim">
        <Link href="/noted/privacy" className="hover:text-text">Privacy</Link>
        <Link href="/noted/terms" className="hover:text-text">Terms</Link>
        <Link href="/noted/support" className="hover:text-text">Support</Link>
      </nav>
    </main>
  );
}
