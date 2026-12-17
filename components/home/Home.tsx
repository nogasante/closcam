"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  Clock3,
  Heart,
  Lock,
  PhoneCall,
  Play,
  ShieldCheck,
  Star,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { LEVEL_SECONDS, MAX_HEARTS, starsFor, BONUS_POINTS } from "@/lib/game";
import { useGame } from "@/lib/useGame";
import { CHANNEL_LABELS, getLevel } from "@/lib/levels";
import { ChannelIcon } from "@/components/game/ChannelIcon";

import { setConsent, useConsent, useMounted } from "@/lib/storage";
import type { Surface } from "@/lib/types";

export type HomeDrill = {
  id: string;
  number: number;
  title: string;
  brief: string;
  surfaces: Surface[];
};


const STATS = [
  { value: "24,124", label: "fraud cases on phones and online in Ghana in 2025" },
  { value: "GH¢37m", label: "put at risk in payment fraud in 2025" },
  { value: "187", label: "people reported a stolen WhatsApp by April 2024" },
];

export function Home({ drills }: { drills: HomeDrill[] }) {
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const consent = useConsent();
  const { input, state } = useGame(drills.length);

  const results = mounted ? input.results : {};
  const tried = drills.filter((drill) => results[drill.id]).length;
  const next = drills.find((drill) => !results[drill.id]) ?? null;
  const hearts = mounted ? state.hearts : MAX_HEARTS;
  const xp = mounted ? state.xp : 0;
  const outOfHearts = hearts === 0 && next !== null;
  const firstVisit = mounted && tried === 0 && !consent;

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.4, delay: reduce ? 0 : delay, ease: [0.2, 0.8, 0.2, 1] as const },
  });

  return (
    <PageShell wide>
      <div className="mx-auto grid max-w-lg gap-5 lg:max-w-none lg:grid-cols-[380px_1fr] lg:items-start lg:gap-10">
        {/* Left column: who you are and why it matters */}
        <div className="grid gap-5 lg:sticky lg:top-24">
          {firstVisit ? null : (
          <motion.section className="card-teal px-5 py-5" aria-label="Your rank" {...rise(0)}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="game text-xs tracking-[0.14em] text-[#b9dcd4] uppercase">Your rank</p>
                <p className="mt-1 text-2xl font-bold">{mounted ? state.rank.name : "New eyes"}</p>
              </div>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12">
                <ShieldCheck size={30} className="text-mint" aria-hidden="true" />
              </span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="xp-track flex-1" aria-hidden="true">
                <span className="xp-fill" style={{ width: `${(mounted ? state.rankProgress : 0) * 100}%` }} />
              </div>
              <p className="game shrink-0 text-sm">
                {xp}
                {mounted && state.nextRank ? ` / ${state.nextRank.min}` : ""} points
              </p>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniStat icon={Star} value={`${mounted ? state.stars : 0}/${drills.length * 3}`} label="stars" />
              <MiniStat icon={Check} value={`${mounted ? state.cleared : 0}/${drills.length}`} label="safe" />
              <MiniStat icon={Heart} value={`${hearts}/${MAX_HEARTS}`} label="hearts" />
            </div>
          </motion.section>
          )}

          {firstVisit ? (
            <motion.section className="lift px-5 py-5" aria-labelledby="intro-title" {...rise(0.05)}>
              <p className="sticker">Free · No sign-up · For all ages</p>
              <h1 id="intro-title" className="mt-3 text-[26px] leading-tight font-bold">
                Can you spot the scam?
              </h1>
              <p className="mt-2 text-[17px] text-muted">
                Practise on the same screens MoMo scams come on, with the words scammers in Ghana really use. It’s all
                pretend, so no real money moves.
              </p>
              <ul className="mt-4 grid grid-cols-3 gap-2" aria-label="The six ways scams reach you">
                {(["whatsapp", "sms", "call", "ussd", "prompt", "inperson"] as const).map((channel) => (
                  <li key={channel} className="flex flex-col items-center gap-1.5 rounded-2xl bg-paper px-1 py-2.5 text-center">
                    <ChannelIcon channel={channel} size={36} />
                    <span className="text-[13px] leading-tight font-semibold">{CHANNEL_LABELS[channel]}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[15px] font-semibold text-muted">How to play</p>
              <ul className="mt-2 grid gap-3">
                <Rule icon={Clock3} title="Pick A, B or C" text={`You get ${LEVEL_SECONDS} seconds. Take your time.`} />
                <Rule icon={Heart} title={`${MAX_HEARTS} hearts`} text="Fall for a scam and you lose one." />
                <Rule icon={Zap} title="Stuck?" text="Tap Help for the warning signs, or Read it to hear it out loud." />
              </ul>
              {next ? (
                <Link href={`/drills/${next.id}`} className="btn btn-play mt-5" onClick={() => setConsent()}>
                  <Play size={18} className="fill-current" aria-hidden="true" />
                  Play level 1
                </Link>
              ) : null}
            </motion.section>
          ) : null}

          <motion.section className="lift hidden px-5 py-5 lg:block" aria-labelledby="why-title" {...rise(0.1)}>
            <WhyItMatters />
          </motion.section>
        </div>

        {/* Right column: the game */}
        <div className="grid gap-5">
          {outOfHearts ? (
            <motion.section className="lift border-2 border-heart/30 px-5 py-5" aria-labelledby="hearts-title" {...rise(0.05)}>
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-danger-wash">
                  <Heart size={24} className="text-heart" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="hearts-title" className="text-xl font-bold">
                    You’re out of hearts
                  </h2>
                  <p className="mt-1 text-muted">Read 6 quick safety rules to get all 3 back. You can still replay any level you’ve played.</p>
                </div>
              </div>
              <Link href="/toolkit#checklist" className="btn btn-primary mt-4">
                <BookOpenCheck size={18} aria-hidden="true" />
                Read the rules
              </Link>
            </motion.section>
          ) : next && !firstVisit ? (
            <motion.section className="lift overflow-hidden" aria-labelledby="next-title" {...rise(0.05)}>
              <div className="flex items-center gap-4 px-5 pt-5">
                <span className="level-node is-next" aria-hidden="true">
                  {next.number}
                </span>
                <div className="min-w-0">
                  <p className="game text-xs tracking-[0.14em] text-muted uppercase">
                    {tried === 0 ? "Start here" : "Up next"} · Level {next.number} of {drills.length}
                  </p>
                  <h2 id="next-title" className="mt-1 text-xl leading-tight font-bold">
                    {next.title}
                  </h2>
                </div>
              </div>
              <p className="px-5 pt-3 text-muted">{next.brief}</p>
              <div className="px-5 pt-4 pb-5">
                <Link href={`/drills/${next.id}`} className="btn btn-play" onClick={() => setConsent()}>
                  <Play size={18} className="fill-current" aria-hidden="true" />
                  {tried === 0 ? "Play level 1" : `Play level ${next.number}`}
                </Link>
              </div>
            </motion.section>
          ) : next ? null : (
            <motion.section className="lift px-5 py-5" aria-labelledby="done-title" {...rise(0.05)}>
              <p className="sticker">All 10 levels played</p>
              <h2 id="done-title" className="mt-3 text-2xl font-bold">
                {state.cleared === drills.length ? "Chale, nobody can scam you! Safe in every level." : "You've played every level."}
              </h2>
              <p className="mt-1 text-muted">Play any level again for more stars, or try the 2 bonus levels below.</p>
              <Link href="/score" className="btn btn-primary mt-4">
                See your trophies
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </motion.section>
          )}

          <section className="lift px-3 pt-5 pb-3 sm:px-5" aria-labelledby="map-title">
            <div className="flex items-baseline justify-between px-2">
              <h2 id="map-title" className="text-xl font-bold">
                All levels
              </h2>
              {tried > 0 ? (
                <Link href="/score#learned" className="text-sm font-semibold text-green underline">
                  {tried} {tried === 1 ? "lesson" : "lessons"} learned
                </Link>
              ) : (
                <p className="game text-sm text-muted">
                  {tried} of {drills.length} played
                </p>
              )}
            </div>
            <LevelMap drills={drills} results={results} nextId={next?.id ?? null} />
          </section>

          <section aria-labelledby="bonus-title">
            <h2 id="bonus-title" className="px-1 text-xl font-bold">
              Bonus levels
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Bonus
                href="/call"
                icon={PhoneCall}
                title="The fake security call"
                text="A caller talks to you live. Hang up before you give anything away."
                state={!mounted || input.call === null ? "open" : input.call ? "safe" : "caught"}
              />
              <Bonus
                href="/protect"
                icon={Lock}
                title="Lock your WhatsApp"
                text="4 quick steps so nobody can steal your WhatsApp."
                state={mounted && input.protect ? "safe" : "open"}
              />
            </div>
          </section>

          <section className="lift px-5 py-5 lg:hidden" aria-labelledby="why-title-m">
            <WhyItMatters headingId="why-title-m" />
          </section>

          <p className="px-1 pb-2 text-sm text-muted">
            Training only. CloScam is not a bank, a network or the government.{" "}
            <Link href="/credits" className="font-medium text-green underline">
              Credits
            </Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}

function LevelMap({
  drills,
  results,
  nextId,
}: {
  drills: HomeDrill[];
  results: Record<string, { correct: boolean; secondsLeft?: number; hint?: boolean; at: string }>;
  nextId: string | null;
}) {
  return (
    <ol className="mt-4 grid">
      {drills.map((drill, index) => {
        const result = results[drill.id];
        const state = result ? (result.correct ? "safe" : "caught") : drill.id === nextId ? "next" : "open";
        const stars = starsFor(result as never);
        const level = getLevel(drill.id);
        const last = index === drills.length - 1;
        return (
          <li key={drill.id} className="relative">
            {!last ? (
              <span
                className={`map-track ${state === "safe" ? "is-done" : ""}`}
                aria-hidden="true"
              />
            ) : null}
            <Link
              href={`/drills/${drill.id}`}
              onClick={() => setConsent()}
              className={`map-row is-${state}`}
              aria-label={`Level ${drill.number}: ${drill.title}. ${
                state === "safe" ? `Stayed safe, ${stars} stars` : state === "caught" ? "Got caught. Play again" : state === "next" ? "Play next" : "Not played yet"
              }`}
            >
              <span className={`level-node map-node is-${state}`} aria-hidden="true">
                {state === "safe" ? (
                  <Check size={22} strokeWidth={3} />
                ) : state === "caught" ? (
                  <X size={22} strokeWidth={3} />
                ) : (
                  drill.number
                )}
              </span>
              <span className="map-card">
                {level ? <ChannelIcon channel={level.channel} size={34} /> : null}
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-tight font-bold">{drill.title}</span>
                  <span className="mt-1 flex items-center gap-2 text-[14px] text-muted">
                    {level ? CHANNEL_LABELS[level.channel] : ""}
                    {result ? (
                      <span className="flex gap-0.5" aria-hidden="true">
                        {[0, 1, 2].map((i) => (
                          <Star key={i} size={14} className={i < stars ? "fill-sun text-sun" : "text-[#c7d4d1]"} />
                        ))}
                      </span>
                    ) : null}
                  </span>
                </span>
                {state === "next" ? (
                  <span className="game shrink-0 rounded-full bg-sun px-3 py-1.5 text-[14px] font-bold text-[#2b1d00]">Play</span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

function MiniStat({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <p className="rounded-2xl bg-white/10 px-2 py-2.5">
      <span className="game flex items-center justify-center gap-1.5 text-lg">
        <Icon size={15} className="text-sun" aria-hidden="true" />
        {value}
      </span>
      <span className="block text-xs text-[#b9dcd4]">{label}</span>
    </p>
  );
}

function Rule({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint-2 text-green">
        <Icon size={20} aria-hidden="true" />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-[15px] leading-snug text-muted">{text}</span>
      </span>
    </li>
  );
}

function Bonus({
  href,
  icon: Icon,
  title,
  text,
  state,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  text: string;
  state: "open" | "safe" | "caught";
}) {
  return (
    <Link href={href} className="lift flex gap-4 px-4 py-4 transition-transform hover:-translate-y-0.5" onClick={() => setConsent()}>
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          state === "safe" ? "bg-green text-white" : state === "caught" ? "bg-danger text-white" : "bg-sun-wash text-[#8a6100]"
        }`}
      >
        {state === "safe" ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : <Icon size={22} aria-hidden="true" />}
      </span>
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-[15px] leading-snug text-muted">{text}</span>
        <span className="game mt-1.5 inline-flex items-center gap-1 text-sm text-green">
          <Zap size={14} className="fill-sun text-sun" aria-hidden="true" />
          {state === "safe" ? "Done" : state === "caught" ? "Try again" : `+${BONUS_POINTS} points`}
        </span>
      </span>
    </Link>
  );
}

function WhyItMatters({ headingId = "why-title" }: { headingId?: string }) {
  return (
    <>
      <h2 id={headingId} className="text-lg font-bold">
        Why this matters
      </h2>
      <ul className="mt-3 grid gap-3">
        {STATS.map((stat) => (
          <li key={stat.value} className="flex items-baseline gap-3">
            <span className="game w-[88px] shrink-0 text-xl text-green">{stat.value}</span>
            <span className="text-[15px] leading-snug text-muted">{stat.label}</span>
          </li>
        ))}
      </ul>
      <Link href="/toolkit#sources" className="mt-3 inline-block text-sm font-medium text-green underline">
        Where these numbers come from
      </Link>
    </>
  );
}
