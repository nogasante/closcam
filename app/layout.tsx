import type { Metadata, Viewport } from "next";
import "@fontsource/bricolage-grotesque/latin-700.css";
import "@fontsource/bricolage-grotesque/latin-800.css";
import "@fontsource/figtree/latin-400.css";
import "@fontsource/figtree/latin-500.css";
import "@fontsource/figtree/latin-600.css";
import "@fontsource/figtree/latin-700.css";
import "@fontsource/figtree/latin-800.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "./globals.css";
import { PressSound } from "@/components/PressSound";

export const metadata: Metadata = {
  title: {
    default: "CloScam",
    template: "%s - CloScam",
  },
  description:
    "Scammers rush you. CloScam teaches you to wait first: ten fake mobile money scams on a fake phone, built from real Ghana alerts. Nothing real is sent.",
  applicationName: "CloScam",
};

export const viewport: Viewport = {
  themeColor: "#f5f0e6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-full flex-col antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <PressSound />
        {children}
      </body>
    </html>
  );
}
