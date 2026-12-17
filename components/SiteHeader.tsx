"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Map, ScanSearch, ShieldCheck, Trophy, Zap } from "lucide-react";
import { MAX_HEARTS } from "@/lib/game";
import { useGame } from "@/lib/useGame";
import { useMounted } from "@/lib/storage";

const NAV = [
  { href: "/", label: "Levels", icon: Map, match: (path: string) => path === "/" || path.startsWith("/drills") || path === "/call" || path === "/protect" },
  { href: "/toolkit", label: "Check", icon: ScanSearch, match: (path: string) => path.startsWith("/toolkit") },
  { href: "/score", label: "Trophies", icon: Trophy, match: (path: string) => path === "/score" },
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="CloScam home">
      <span className="brand-mark" aria-hidden="true">
        <ShieldCheck size={20} strokeWidth={2.4} />
      </span>
      <span>
        Clo<b>Scam</b>
      </span>
    </Link>
  );
}

export function GamePills({ compact = false }: { compact?: boolean }) {
  const mounted = useMounted();
  const { state } = useGame();
  const hearts = mounted ? state.hearts : MAX_HEARTS;
  const xp = mounted ? state.xp : 0;
  return (
    <div className="flex items-center gap-2">
      <span className="pill" aria-label={`${hearts} of ${MAX_HEARTS} hearts`}>
        {compact ? (
          <>
            <Heart size={16} className="fill-heart text-heart" aria-hidden="true" />
            {hearts}
          </>
        ) : (
          Array.from({ length: MAX_HEARTS }, (_, index) => (
            <Heart
              key={index}
              size={16}
              className={index < hearts ? "fill-heart text-heart" : "text-[#c7d4d1]"}
              aria-hidden="true"
            />
          ))
        )}
      </span>
      <span className="pill" aria-label={`${xp} points`}>
        <Zap size={16} className="fill-sun text-sun" aria-hidden="true" />
        {xp}
      </span>
    </div>
  );
}

export function SiteHeader({ action, pills = true }: { action?: React.ReactNode; pills?: boolean }) {
  const path = usePathname() ?? "";
  return (
    <header className="nav-frost">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((item) => {
            const on = item.match(path);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={`nav-link ${on ? "is-on" : ""}`}
              >
                <Icon size={17} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {pills ? <GamePills compact /> : null}
          {action}
        </div>
      </div>
    </header>
  );
}

export function TabBar() {
  const path = usePathname() ?? "";
  return (
    <nav className="tabbar lg:hidden" aria-label="Main">
      {NAV.map((item) => {
        const on = item.match(path);
        const Icon = item.icon;
        return (
          <Link key={item.href} href={item.href} aria-current={on ? "page" : undefined} className={on ? "is-on" : ""}>
            <Icon size={22} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-6xl px-4 pt-14 pb-28 lg:px-8 lg:pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm">
        <p className="text-muted">Training only. CloScam is not a bank, a network or an authority.</p>
        <div className="flex gap-5 font-medium text-green">
          <Link href="/toolkit#sources">Sources</Link>
          <Link href="/credits">Credits</Link>
        </div>
      </div>
    </footer>
  );
}
