"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, Target, X } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SimulationBanner } from "@/components/PageShell";

export type FlagEntry = { label: string; detail: string };

/**
 * The frame around a level.
 * Phone: the game fills the screen. Desktop: the phone on the left, the brief and warning signs on the right.
 */
export function ConsoleFrame({
  kicker,
  title,
  brief,
  objective,
  flags,
  progress,
  children,
}: {
  kicker: string;
  title: string;
  brief: string;
  objective: string;
  flags: FlagEntry[];
  progress: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="hidden lg:sticky lg:top-0 lg:z-30 lg:block">
        <SiteHeader />
      </div>
      <SimulationBanner />
      <div className="mx-auto grid w-full max-w-[1120px] flex-1 lg:grid-cols-[420px_minmax(300px,1fr)] lg:gap-12 lg:px-8 lg:py-10">
        <div className="flex min-w-0 flex-col">{children}</div>
        <aside className="hidden lg:block">
          <div className="sticky top-28 grid gap-5">
            <div className="lift px-6 py-6">
              <p className="game text-xs tracking-[0.14em] text-muted uppercase">{kicker}</p>
              <h1 className="mt-2 text-[32px] leading-[1.08] font-bold">{title}</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-muted">{brief}</p>
              <div className="mt-5 flex gap-3 rounded-2xl bg-mint-2 px-4 py-3">
                <Target size={20} className="mt-0.5 shrink-0 text-green" aria-hidden="true" />
                <p>
                  <span className="block text-sm font-semibold text-green">Your goal</span>
                  <span className="block text-[16px] font-medium">{objective}</span>
                </p>
              </div>
            </div>
            <div className="lift px-6 py-5">
              <p className="font-semibold">Warning signs</p>
              {flags.length > 0 ? (
                <ul className="mt-3 grid gap-2.5">
                  {flags.map((flag, index) => (
                    <motion.li
                      key={`${flag.label}-${index}`}
                      className="flex items-start gap-2.5 text-[15px]"
                      initial={reduce ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-danger-wash">
                        <AlertTriangle size={14} className="text-danger" aria-hidden="true" />
                      </span>
                      <span>{flag.detail}</span>
                    </motion.li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">Tap Help on the phone to see them. They also show after you answer.</p>
              )}
            </div>
            <p className="px-1 text-sm text-muted">{progress}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function CloseLevel() {
  return (
    <Link
      href="/"
      className="inline-flex h-12 min-w-11 shrink-0 flex-col items-center justify-center rounded-xl px-1 text-muted hover:bg-paper-2"
      aria-label="Exit this level and go back to all levels"
    >
      <X size={22} aria-hidden="true" />
      <span className="text-[11px] leading-none font-semibold">Exit</span>
    </Link>
  );
}
