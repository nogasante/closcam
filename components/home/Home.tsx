"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CreditCard,
  Lock,
  MessageCircle,
  MessageSquare,
  Pause,
  PhoneCall,
  ScanSearch,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";
import { SiteFooter, Brand } from "@/components/SiteHeader";
import { CountUp } from "@/components/motion/CountUp";
import { HeroPhone } from "@/components/landing/HeroPhone";
import { RoomArt } from "@/components/phone/RoomArt";
import { setConsent, useExtras, useMounted, useProgress, useProtectSteps } from "@/lib/storage";
import type { Surface } from "@/lib/types";

export type HomeDrill = {
  id: string;
  number: number;
  title: string;
  brief: string;
  surfaces: Surface[];
};

const RANKS = [
  { name: "New", xp: 0 },
  { name: "Spotter", xp: 100 },
  { name: "Careful", xp: 300 },
  { name: "Sharp", xp: 600 },
  { name: "Closer", xp: 1000 },
];

const SURFACE_ICON: Record<Surface, LucideIcon> = {
  chat: MessageCircle,
  sms: MessageSquare,
  call: PhoneCall,
  payment_page: CreditCard,
  scene: Store,
  prompt: Smartphone,
};

const SURFACE_WORD: Record<Surface, string> = {
  chat: "Chat",
  sms: "Text",
  call: "Call",
  payment_page: "Pay page",
  scene: "In person",
  prompt: "Prompt",
};

const HOW = [
  {
    title: "A fake scam lands",
    text: "A chat, a text or a call plays out on a fake phone. Every one is built from a real Ghana alert.",
  },
  {
    title: "The clock rushes you",
    text: "Scammers win on speed. Press Wait first to stop the clock and see the warning signs.",
  },
  {
    title: "You pick, it plays out",
    text: "Choose a reply and watch what happens next. A wrong move costs training cedis, never real ones.",
  },
];

export function Home({ drills }: { drills: HomeDrill[] }) {
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const progress = useProgress();
  const extras = useExtras();
  const protect = useProtectSteps();

  const results = mounted ? progress.results : {};
  const tried = drills.filter((drill) => results[drill.id]).length;
  const safe = drills.filter((drill) => results[drill.id]?.correct).length;
  const xp = Object.values(results).reduce((sum, item) => sum + (item.correct ? 100 : 40), 0);
  const rank = [...RANKS].reverse().find((item) => xp >= item.xp)?.name ?? "New";
  const next = drills.find((drill) => !results[drill.id]) ?? null;
  const protectDone = mounted ? ["p-pin", "p-code", "p-call", "p-recover"].filter((id) => protect[id]).length : 0;
  const startHref = next ? `/drills/${next.id}` : "/score";
  const startLabel = tried === 0 ? "Start drill 1" : next ? `Continue with drill ${next.number}` : "See your results";

  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: [0.2, 0.8, 0.2, 1] as const },
        };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="nav-frost sticky top-0">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
          <Brand />
          <nav className="flex items-center gap-1" aria-label="Main">
            <a href="#drills" className="nav-link">
              Drills
            </a>
            <Link href="/toolkit" className="nav-link">
              Toolkit
            </Link>
          </nav>
        </div>
      </header>

      <main id="content" className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-10 pb-16 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:pt-16 lg:pb-24">
          <div>
            <motion.p className="sticker" {...rise(0)}>
              <Pause size={14} strokeWidth={3} aria-hidden="true" />
              Mobile money scam practice, made in Ghana
            </motion.p>
            <motion.h1 className="t-display mt-6" {...rise(0.05)}>
              <span className="block">Scammers</span>
              <span className="block">rush you.</span>
              <span className="marker">Wait first.</span>
            </motion.h1>
            <motion.p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl" {...rise(0.1)}>
              CloScam drops you into ten fake scams on a fake phone, so the first time you meet one is not the time it
              costs you. It takes about ten minutes.
            </motion.p>
            <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center" {...rise(0.15)}>
              <Link href={startHref} className="btn btn-primary sm:w-auto sm:px-7" onClick={() => setConsent()}>
                {startLabel}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/toolkit" className="btn btn-secondary sm:w-auto sm:px-6">
                <ScanSearch size={18} aria-hidden="true" />
                Check a real message
              </Link>
            </motion.div>
            <motion.ul className="mt-8 grid gap-2 text-[15px] sm:grid-cols-3 sm:gap-4" {...rise(0.2)}>
              {["Every scam here is fake", "Never type a real PIN", "Not a bank or network"].map((text) => (
                <li key={text} className="flex items-center gap-2 font-semibold">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-safe text-white">
                    <Check size={13} strokeWidth={3} aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </motion.ul>
          </div>
          <div className="relative py-4">
            <div className={reduce ? "" : "hero-float"} style={reduce ? { transform: "rotate(-3deg)" } : undefined}>
              <HeroPhone />
            </div>
            <p className="sticker absolute top-6 right-2 rotate-6 bg-card sm:right-10">Drill 3 of 10</p>
          </div>
        </section>

        {tried > 0 ? (
          <section className="mx-auto w-full max-w-6xl px-4 pb-12 lg:px-8" aria-label="Your progress">
            <div className="lift grid gap-5 px-5 py-5 sm:grid-cols-[1fr_auto] sm:items-center sm:px-7">
              <div>
                <p className="eyebrow">Your progress</p>
                <p className="display mt-1 text-2xl font-extrabold">
                  {tried === drills.length ? "All ten done." : `${tried} of ${drills.length} done.`} {safe} stayed safe.
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="hw-track flex-1" aria-hidden="true">
                    <motion.div
                      className="hw-fill"
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${(tried / drills.length) * 100}%` }}
                      transition={{ duration: reduce ? 0 : 0.7 }}
                    />
                  </div>
                  <p className="mono shrink-0 text-sm">
                    <CountUp to={xp} /> XP · {rank}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={startHref} className="btn btn-primary sm:w-auto sm:px-6">
                  {next ? `Drill ${next.number}` : "Results"}
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
                {next ? (
                  <Link href="/score" className="btn btn-secondary sm:w-auto sm:px-5">
                    Results so far
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        <section className="ink-band" aria-labelledby="how-title">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 lg:px-8 lg:py-20">
            <p className="eyebrow">How it works</p>
            <h2 id="how-title" className="mt-2 max-w-2xl text-3xl sm:text-4xl">
              A scam is a race. The safe move is to stop running.
            </h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {HOW.map((step, index) => (
                <li key={step.title} className="border-t-2 border-[#f5f0e6]/30 pt-5">
                  <span className="mono text-sm text-sun">0{index + 1}</span>
                  <h3 className="mt-2 text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 grid gap-6 border-t-2 border-[#f5f0e6]/30 pt-8 sm:grid-cols-3">
              <Stat value={24124} label="electronic fraud incidents recorded in Ghana in 2025" />
              <Stat value={37} prefix="GH¢" suffix="m" label="value at risk in the payment services sector, 2025" />
              <Stat value={187} label="WhatsApp takeover reports by April 2024" />
            </div>
            <p className="mt-4 text-sm text-muted">
              <Link href="/toolkit#sources" className="underline">
                Where these numbers come from
              </Link>
            </p>
          </div>
        </section>

        <section id="drills" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 pt-16 lg:px-8" aria-labelledby="drills-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">The ten drills</p>
              <h2 id="drills-title" className="mt-2 text-3xl sm:text-4xl">
                Meet each scam here first.
              </h2>
            </div>
            <p className="max-w-sm text-muted">Any order works. Your first answer in each drill is the one that counts.</p>
          </div>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {drills.map((drill) => {
              const result = results[drill.id];
              const state = result ? (result.correct ? "safe" : "caught") : next?.id === drill.id ? "next" : "open";
              return (
                <li key={drill.id}>
                  <Link
                    href={`/drills/${drill.id}`}
                    className={`drill-card ${state === "next" ? "is-next" : ""}`}
                    onClick={() => setConsent()}
                  >
                    <span className="relative block h-36 overflow-hidden border-b-2 border-edge">
                      <RoomArt id={drill.id} />
                    </span>
                    <span className="flex flex-1 flex-col px-4 pt-4 pb-5">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`drill-num is-${state}`}>{String(drill.number).padStart(2, "0")}</span>
                        <StateChip state={state} />
                      </span>
                      <span className="display mt-3 text-xl leading-tight font-extrabold">{drill.title}</span>
                      <span className="mt-1.5 block text-[15px] leading-snug text-muted">{drill.brief}</span>
                      <span className="mt-auto flex flex-wrap gap-2 pt-4">
                        {drill.surfaces.map((surface) => {
                          const Icon = SURFACE_ICON[surface];
                          return (
                            <span key={surface} className="chip chip-open">
                              <Icon size={13} aria-hidden="true" />
                              {SURFACE_WORD[surface]}
                            </span>
                          );
                        })}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pt-16 lg:px-8" aria-labelledby="more-title">
          <p className="eyebrow">After the drills</p>
          <h2 id="more-title" className="mt-2 text-3xl sm:text-4xl">
            Two more rooms and a toolkit.
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Extra
              href="/call"
              icon={PhoneCall}
              title="Live call"
              text="A fake caller talks back. Hang up before you give anything away."
              status={!mounted || extras.call === null ? "Not tried yet" : extras.call ? "You stayed safe" : "You got caught"}
            />
            <Extra
              href="/protect"
              icon={Lock}
              title="Lock your WhatsApp"
              text="Four quick steps that stop an account takeover before anyone tries."
              status={`${protectDone} of 4 steps done`}
            />
            <Extra
              href="/toolkit"
              icon={ScanSearch}
              title="Check a message"
              text="Paste a text you got and see its warning signs. It never leaves your phone."
              status="Plus the six rules and the report lines"
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ value, label, prefix = "", suffix = "" }: { value: number; label: string; prefix?: string; suffix?: string }) {
  return (
    <p>
      <span className="display block text-4xl font-extrabold tracking-tight text-sun sm:text-5xl">
        {prefix}
        <CountUp to={value} />
        {suffix}
      </span>
      <span className="mt-2 block text-sm text-muted">{label}</span>
    </p>
  );
}

function StateChip({ state }: { state: "safe" | "caught" | "next" | "open" }) {
  if (state === "safe") return <span className="chip chip-safe">Stayed safe</span>;
  if (state === "caught") return <span className="chip chip-caught">Got caught</span>;
  if (state === "next") return <span className="chip chip-next">Up next</span>;
  return null;
}

function Extra({
  href,
  icon: Icon,
  title,
  text,
  status,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  text: string;
  status: string;
}) {
  return (
    <Link href={href} className="drill-card px-5 py-5" onClick={() => setConsent()}>
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-edge bg-sun">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className="display mt-4 text-xl font-extrabold">{title}</span>
      <span className="mt-1 block text-muted">{text}</span>
      <span className="mt-4 text-sm font-bold">{status}</span>
    </Link>
  );
}
