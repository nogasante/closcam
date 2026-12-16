"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/#drills", label: "Drills", match: (path: string) => path.startsWith("/drills") || path === "/score" },
  { href: "/toolkit", label: "Toolkit", match: (path: string) => path.startsWith("/toolkit") },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="CloScam home">
      <span className="brand-mark" aria-hidden="true" />
      CloScam
    </Link>
  );
}

export function SiteHeader({ action }: { action?: React.ReactNode }) {
  const path = usePathname() ?? "";
  return (
    <header className="nav-frost">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
        <Brand />
        <nav className="flex items-center gap-1" aria-label="Main">
          {NAV.map((item) => {
            const on = item.match(path);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={`nav-link ${on ? "is-on" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
          {action ? <span className="ml-1">{action}</span> : null}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-6xl px-4 pt-16 pb-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-edge pt-6 text-sm">
        <p className="font-semibold">Training only. CloScam is not a bank, a network or an authority.</p>
        <div className="flex gap-5 text-muted">
          <Link href="/toolkit#sources" className="underline">
            Sources
          </Link>
          <Link href="/credits" className="underline">
            Credits
          </Link>
        </div>
      </div>
    </footer>
  );
}
