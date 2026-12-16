"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CreditCard,
  Lock,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  type LucideIcon,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { SiteFooter } from "@/components/SiteHeader";
import { CountUp } from "@/components/motion/CountUp";
import { RoomArt } from "@/components/phone/RoomArt";
import { setConsent, useConsent, useExtras, useMounted, useProgress, useProtectSteps } from "@/lib/storage";
import type { Surface } from "@/lib/types";

export type PathDrill = {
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

export function TrainPath({ drills }: { drills: PathDrill[] }) {
  const mounted = useMounted();
  const consent = useConsent();
  const progress = useProgress();
  const extras = useExtras();
  const protect = useProtectSteps();
  const reduce = useReducedMotion();

  if (!mounted) {
    return (
      <PageShell wide>
        <h1 className="text-3xl font-extrabold">Train</h1>
      </PageShell>
    );
  }

  if (!consent) return <Welcome first={drills[0]} />;

  const results = progress.results;
  const tried = drills.filter((drill) => results[drill.id]).length;
  const safe = drills.filter((drill) => results[drill.id]?.correct).length;
  const xp = Object.values(results).reduce((sum, item) => sum + (item.correct ? 100 : 40), 0);
  const rank = [...RANKS].reverse().find((item) => xp >= item.xp)?.name ?? "New";
  const nextRank = RANKS.find((item) => item.xp > xp);
  const next = drills.find((drill) => !results[drill.id]) ?? null;
  const protectDone = ["p-pin", "p-code", "p-call", "p-recover"].filter((id) => protect[id]).length;

  return (
    <PageShell wide>
      <section className="lift px-5 py-6 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-muted">Your training</p>
            <h1 className="mt-1 text-[28px] leading-tight font-extrabold sm:text-[32px]">
              {tried === 0
                ? "Ten scams. Meet them here first."
                : tried < drills.length
                  ? `${tried} of ${drills.length} done. Keep going.`
                  : "Path complete. Well done."}
            </h1>
          </div>
          <div className="flex items-center gap-5 text-sm font-bold">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={18} className="text-safe" aria-hidden="true" />
              <span className="nums">
                <CountUp to={safe} /> safe
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <Star size={18} className="text-green" aria-hidden="true" />
              <span className="nums">
                <CountUp to={xp} /> XP
              </span>
            </span>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <div className="hw-track flex-1" aria-label={`${tried} of ${drills.length} drills done`}>
            <motion.div
              className="hw-fill"
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${(tried / drills.length) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            />
          </div>
          <p className="shrink-0 text-sm text-muted">
            Rank: <span className="font-bold text-ink">{rank}</span>
            {nextRank ? ` · ${nextRank.xp - xp} XP to ${nextRank.name}` : ""}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {next ? (
            <Link href={`/drills/${next.id}`} className="btn btn-primary sm:w-auto sm:px-6">
              {tried === 0 ? "Start the first drill" : `Continue: ${next.title}`}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <Link href="/score" className="btn btn-primary sm:w-auto sm:px-6">
              See your results
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
          {tried > 0 && next ? (
            <Link href="/score" className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-muted">
              Results so far
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="path-title">
          <h2 id="path-title" className="text-xl font-extrabold">
            The ten drills
          </h2>
          <p className="mt-1 text-sm text-muted">Any order works. Your first answer in each drill is the one that counts.</p>
          <ol className="path-line relative mt-4 grid gap-1">
            {drills.map((drill, index) => {
              const result = results[drill.id];
              const state = result ? (result.correct ? "safe" : "caught") : next?.id === drill.id ? "next" : "open";
              return (
                <motion.li
                  key={drill.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.03 * index, duration: 0.2 }}
                >
                  <Link href={`/drills/${drill.id}`} className={`path-row ${state === "next" ? "is-next" : ""}`}>
                    <span className={`path-node is-${state}`} aria-hidden="true">
                      {drill.number}
                    </span>
                    <span className="relative hidden h-16 w-28 shrink-0 overflow-hidden rounded-xl sm:block">
                      <RoomArt id={drill.id} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold">{drill.title}</span>
                        <StateChip state={state} />
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug text-muted">{drill.brief}</span>
                      <span className="mt-1.5 flex flex-wrap gap-3 text-xs text-muted">
                        {drill.surfaces.map((surface) => {
                          const Icon = SURFACE_ICON[surface];
                          return (
                            <span key={surface} className="inline-flex items-center gap-1">
                              <Icon size={13} aria-hidden="true" />
                              {SURFACE_WORD[surface]}
                            </span>
                          );
                        })}
                      </span>
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </ol>
        </section>

        <aside className="grid content-start gap-4">
          <h2 className="text-xl font-extrabold">Bonus rooms</h2>
          <Link href="/call" className="lift block px-4 py-4">
            <span className="flex items-center gap-2 font-extrabold">
              <PhoneCall size={18} className="text-green" aria-hidden="true" />
              Live call
            </span>
            <span className="mt-1 block text-sm text-muted">
              A fake caller talks back. Hang up before you give anything away.
            </span>
            <span className="mt-2 block text-xs font-bold text-muted">
              {extras.call === null ? "Not tried" : extras.call ? "You stayed safe" : "You got caught"}
            </span>
          </Link>
          <Link href="/protect" className="lift block px-4 py-4">
            <span className="flex items-center gap-2 font-extrabold">
              <Lock size={18} className="text-green" aria-hidden="true" />
              Lock your WhatsApp
            </span>
            <span className="mt-1 block text-sm text-muted">
              Four quick steps to protect your account before anyone tries.
            </span>
            <span className="mt-2 block text-xs font-bold text-muted">{protectDone} of 4 steps done</span>
          </Link>
          <Link href="/toolkit" className="block rounded-2xl border border-line px-4 py-4">
            <span className="font-extrabold">Got a message right now?</span>
            <span className="mt-1 block text-sm text-muted">
              Paste it into the Toolkit to see warning signs. It never leaves your phone.
            </span>
          </Link>
        </aside>
      </div>
      <SiteFooter />
    </PageShell>
  );
}

function StateChip({ state }: { state: "safe" | "caught" | "next" | "open" }) {
  if (state === "safe") return <span className="chip chip-safe">Stayed safe</span>;
  if (state === "caught") return <span className="chip chip-caught">Got caught</span>;
  if (state === "next") return <span className="chip chip-next">Up next</span>;
  return null;
}

function Welcome({ first }: { first?: PathDrill }) {
  return (
    <PageShell>
      <section className="lift px-5 py-6">
        <p className="text-sm font-bold text-muted">Before you start</p>
        <h1 className="mt-1 text-[28px] leading-tight font-extrabold">Practise on fake scams, safely.</h1>
        <ul className="mt-5 grid gap-3">
          <Promise text="Every message, call and payment here is fake. Nothing real is sent." />
          <Promise text="CloScam is not a bank, a network or an authority." />
          <Promise text="Never type your real PIN or codes. We do not ask for or store them." />
        </ul>
        <button
          type="button"
          className="btn btn-primary mt-6"
          onClick={() => setConsent()}
        >
          I understand, show me the drills
        </button>
        {first ? (
          <p className="mt-3 text-sm text-muted">First up: {first.title}. It takes about a minute.</p>
        ) : null}
      </section>
    </PageShell>
  );
}

function Promise({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-3">
      <ShieldCheck size={20} className="mt-0.5 shrink-0 text-safe" aria-hidden="true" />
      <span>{text}</span>
    </li>
  );
}
