import type { Metadata, Viewport } from "next";
import { profile } from "@/lib/content";
import { CommandPalette } from "@/components/CommandPalette";
import "@fontsource-variable/geist";
import "./globals.css";
import "./play.css";
import "./world.css";

const siteUrl = "https://ronitjain.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name} · ${profile.role}`,
  description: profile.tagline,
  keywords: [
    profile.name,
    "Forward Deployed Engineer",
    "AI agents",
    "voice AI",
    "RAG",
    "portfolio",
  ],
  authors: [{ name: profile.name }],
  openGraph: {
    title: `${profile.name} · ${profile.role}`,
    description: profile.tagline,
    url: siteUrl,
    siteName: profile.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} · ${profile.role}`,
    description: profile.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
    { media: "(prefers-color-scheme: dark)", color: "#151513" },
  ],
};

// Runs before first paint: saved choice first, then the system setting.
const themeScript = `try{var t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-text selection:bg-accent">
        <CommandPalette />
        {children}
      </body>
    </html>
  );
}
