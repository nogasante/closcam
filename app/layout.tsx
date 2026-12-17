import type { Metadata, Viewport } from "next";
import "@fontsource/outfit/latin-400.css";
import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/outfit/latin-700.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./globals.css";
import { PressSound } from "@/components/PressSound";

export const metadata: Metadata = {
  title: {
    default: "CloScam",
    template: "%s - CloScam",
  },
  description:
    "CloScam is a game that trains you to spot mobile money scams: ten levels of fake scams from real Ghana alerts, played on a safe fake phone. Nothing real is sent.",
  applicationName: "CloScam",
};

export const viewport: Viewport = {
  themeColor: "#f2f6f5",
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
