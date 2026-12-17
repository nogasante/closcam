import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Credits",
};

const ITEMS = [
  { name: "Outfit", by: "Rodrigo Fuenzalida", license: "SIL Open Font License", href: "https://fonts.google.com/specimen/Outfit" },
  { name: "Space Grotesk", by: "Florian Karsten", license: "SIL Open Font License", href: "https://fonts.google.com/specimen/Space+Grotesk" },
  { name: "Lucide icons", by: "the Lucide contributors", license: "ISC License", href: "https://lucide.dev" },
];

export default function CreditsPage() {
  return (
    <PageShell>
      <p className="sticker mt-2">Credits</p>
      <h1 className="mt-3 text-[30px] font-bold">Made with open tools</h1>
      <ul className="mt-6 grid gap-3">
        {ITEMS.map((item) => (
          <li key={item.name} className="lift px-4 py-3">
            <a className="font-semibold text-green underline" href={item.href}>
              {item.name}
            </a>
            <span className="block text-sm text-muted">
              By {item.by}. {item.license}.
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">
        <a className="underline" href="https://osebow.com">
          Osebow
        </a>{" "}
        by Cecil Anglow keeps a community fraud database. CloScam does not read it.
      </p>
      <p className="mt-6">
        <Link href="/" className="btn-ghost">
          Back home
        </Link>
      </p>
    </PageShell>
  );
}
