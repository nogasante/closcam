import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Credits",
};

const ITEMS = [
  { name: "Bricolage Grotesque", by: "Mathieu Triay", license: "SIL Open Font License", href: "https://fonts.google.com/specimen/Bricolage+Grotesque" },
  { name: "Figtree", by: "Erik Kennedy", license: "SIL Open Font License", href: "https://fonts.google.com/specimen/Figtree" },
  { name: "JetBrains Mono", by: "JetBrains", license: "SIL Open Font License", href: "https://www.jetbrains.com/lp/mono/" },
  { name: "Lucide icons", by: "the Lucide contributors", license: "ISC License", href: "https://lucide.dev" },
];

export default function CreditsPage() {
  return (
    <PageShell>
      <p className="eyebrow">Credits</p>
      <h1 className="mt-2">Made with open tools</h1>
      <ul className="mt-6 grid gap-3">
        {ITEMS.map((item) => (
          <li key={item.name} className="lift-soft px-4 py-3">
            <a className="font-bold underline" href={item.href}>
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
      <SiteFooter />
    </PageShell>
  );
}
