"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SimulationBanner } from "@/components/PageShell";

export type FlagEntry = { label: string; detail: string };

export function ConsoleFrame({
  kicker,
  title,
  brief,
  objective,
  pressureLabel,
  pressureLeft,
  flags,
  progress,
  children,
  phoneMode = false,
  waited = false,
}: {
  kicker: string;
  title: string;
  brief: string;
  objective: string;
  pressureLabel: string;
  pressureLeft: number;
  flags: FlagEntry[];
  progress: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  phoneMode?: boolean;
  waited?: boolean;
}) {
  const reduce = useReducedMotion();
  const seconds = Math.max(0, Math.round((pressureLeft / 100) * 45));
  const panel = (
    <div className="grid gap-5">
      <div className="lift px-6 py-6">
        <p className="eyebrow">{kicker}</p>
        <h1 className="mt-2 text-[34px] leading-[1.05]">{title}</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-muted">{brief}</p>
        <p className="mt-4 rounded-xl border-2 border-edge bg-paper px-4 py-3 text-[16px] font-semibold">{objective}</p>
        <div className="mt-6">
          <div className="flex items-center justify-between text-sm">
            <span className="font-bold">{waited ? "You stopped the clock" : "The scammer's clock"}</span>
            <span className="mono">{waited ? "paused" : `${seconds}s`}</span>
          </div>
          <div className="hw-track mt-2" aria-label={pressureLabel}>
            <span
              className={`block h-full ${waited ? "bg-sun" : "bg-pop"}`}
              style={{ width: `${Math.max(0, Math.min(100, pressureLeft))}%`, transition: "width 1s linear" }}
            />
          </div>
          <p className="mt-2 text-sm text-muted">
            {waited ? "Good. Real scammers count on you not doing that." : "Press Wait first on the phone to stop it."}
          </p>
        </div>
      </div>
      <div className="lift-soft px-6 py-5">
        <p className="eyebrow">Warning signs so far</p>
        {flags.length > 0 ? (
          <ul className="mt-3 grid gap-2.5">
            {flags.map((flag, index) => (
              <motion.li
                key={`${flag.label}-${index}`}
                className="flex items-start gap-2 text-[15px]"
                initial={reduce ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25 }}
              >
                <AlertTriangle size={16} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
                <span>{flag.detail}</span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">They show up here as the scam plays out.</p>
        )}
      </div>
      <p className="px-1 text-sm text-muted">{progress}</p>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <div className={phoneMode ? "hidden lg:block" : ""}>
        <SiteHeader />
        <SimulationBanner />
      </div>
      <div className="mx-auto grid w-full max-w-[1120px] flex-1 gap-6 px-0 py-0 lg:grid-cols-[minmax(0,420px)_minmax(300px,1fr)] lg:gap-12 lg:px-8 lg:py-10">
        <div className="min-w-0">{children}</div>
        <aside className="hidden lg:block">{panel}</aside>
      </div>
    </div>
  );
}

export function MobileBrief({
  objective,
  flags,
}: {
  objective: string;
  flags: FlagEntry[];
}) {
  return (
    <div className="border-b border-line px-3 py-2 lg:hidden">
      <p className="text-[14px] leading-snug">{objective}</p>
      {flags.length > 0 ? (
        <p className="mt-1 text-[12px] text-miss">
          {flags.length} in the log. {flags[flags.length - 1]?.label}.
        </p>
      ) : null}
    </div>
  );
}

export function LeaveLink() {
  return (
    <Link href="/#drills" className="btn btn-secondary">
      All drills
    </Link>
  );
}
