"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/train", label: "Train" },
  { href: "/toolkit", label: "Toolkit" },
];

export function SiteHeader({ action }: { action?: React.ReactNode }) {
  const path = usePathname() ?? "";
  return (
    <header className="nav-frost">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 lg:px-8">
        <Link href="/" className="display text-[17px] font-extrabold tracking-tight">
          CloScam
        </Link>
        <nav className="flex items-center gap-1" aria-label="Main">
          {NAV.map((item) => {
            const on = path.startsWith(item.href) || (item.href === "/train" && (path.startsWith("/drills") || path === "/score"));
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
          {action ? <span className="ml-2">{action}</span> : null}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 py-12 text-sm text-muted lg:px-8">
      <p>Training only. Not a bank, a network or an authority.</p>
      <Link href="/toolkit#sources" className="underline">
        Sources
      </Link>
      <Link href="/credits" className="underline">
        Credits
      </Link>
    </footer>
  );
}
