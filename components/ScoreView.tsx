"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Check,
  Flag,
  Heart,
  Lock,
  PhoneOff,
  Share2,
  ShieldCheck,
  Snowflake,
  Star,
  Trophy,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { MAX_HEARTS, RANKS, starsFor } from "@/lib/game";
import { getScenarios } from "@/lib/scenarios";
import { getLevel } from "@/lib/levels";
import { clearProgress, useMounted } from "@/lib/storage";
import { useGame } from "@/lib/useGame";
import { PageShell } from "./PageShell";

const TROPHY_ICON: Record<string, LucideIcon> = {
  first: Flag,
  calm: Snowflake,
  five: ShieldCheck,
  all: Award,
  call: PhoneOff,
  lock: Lock,
};

export function ScoreView({ total }: { total: number }) {
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const game = useGame(total);
  const scenarios = getScenarios();
  const [confirmClear, setConfirmClear] = useState(false);
  const [shared, setShared] = useState(false);

  const results = mounted ? game.input.results : {};
  const state = game.state;
  const xp = mounted ? state.xp : 0;
  const stars = mounted ? state.stars : 0;
  const cleared = mounted ? state.cleared : 0;
  const played = Object.keys(results).length;
  const trophies = mounted ? game.trophies : game.trophies.map((trophy) => ({ ...trophy, earned: false }));
  const earned = trophies.filter((trophy) => trophy.earned).length;
  const rankIndex = RANKS.findIndex((rank) => rank.name === state.rank.name);

  async function share() {
    const text = `I stayed safe in ${cleared} of ${total} MoMo scams on CloScam and got ${stars} stars. Can you beat me? 😎`;
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: "CloScam", text, url });
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setShared(true);
      }
    } catch {
      // The person closed the share sheet. Nothing to do.
    }
  }

  return (
    <PageShell wide>
      <h1 className="sr-only">Your trophies</h1>
      <div className="mx-auto grid max-w-lg gap-5 lg:max-w-none lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <div className="grid gap-5 lg:sticky lg:top-24">
          <section className="card-teal px-5 py-6 text-center" aria-label="Your rank">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white/12">
              <Trophy size={40} className="text-sun" aria-hidden="true" />
            </span>
            <p className="game mt-3 text-xs tracking-[0.14em] text-[#b9dcd4] uppercase">
              Rank {Math.max(1, rankIndex + 1)} of {RANKS.length}
            </p>
            <p className="mt-1 text-[28px] leading-tight font-bold">{mounted ? state.rank.name : RANKS[0]?.name}</p>
            <div className="mx-auto mt-4 max-w-xs">
              <div className="xp-track" aria-hidden="true">
                <span className="xp-fill" style={{ width: `${(mounted ? state.rankProgress : 0) * 100}%` }} />
              </div>
              <p className="mt-2 text-sm text-[#b9dcd4]">
                {mounted && state.nextRank ? `${state.nextRank.min - xp} more points to reach ${state.nextRank.name}` : "You reached the top rank!"}
              </p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <Tile icon={Zap} value={String(xp)} label="points" />
              <Tile icon={Star} value={`${stars}/${total * 3}`} label="stars" />
              <Tile icon={Heart} value={`${mounted ? state.hearts : MAX_HEARTS}/${MAX_HEARTS}`} label="hearts" />
            </div>
            <button type="button" className="btn btn-play mt-5" onClick={share}>
              <Share2 size={18} aria-hidden="true" />
              {shared ? "Copied! Paste it to a friend" : "Challenge a friend"}
            </button>
          </section>

          <section className="lift px-5 py-5" aria-labelledby="trophy-title">
            <div className="flex items-baseline justify-between">
              <h2 id="trophy-title" className="text-xl font-bold">
                Trophies
              </h2>
              <p className="game text-sm text-muted">
                {earned}/{trophies.length}
              </p>
            </div>
            <ul className="mt-4 grid grid-cols-3 gap-3">
              {trophies.map((trophy, index) => {
                const Icon = TROPHY_ICON[trophy.id] ?? Award;
                return (
                  <motion.li
                    key={trophy.id}
                    className="text-center"
                    initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: reduce ? 0 : 0.05 * index }}
                  >
                    <span
                      className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                        trophy.earned ? "bg-sun text-[#2b1d00] shadow-[0_4px_0_#c68f00]" : "bg-paper-2 text-[#9fb3b0]"
                      }`}
                    >
                      <Icon size={28} aria-hidden="true" />
                    </span>
                    <span className="mt-2 block text-[13px] leading-tight font-semibold">{trophy.name}</span>
                    <span className="block text-[12px] leading-tight text-muted">
                      {trophy.earned ? "Earned" : trophy.detail}
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        </div>

        <section className="lift px-4 py-5 sm:px-5" aria-labelledby="list-title">
          <div className="flex items-baseline justify-between px-1">
            <h2 id="list-title" className="text-xl font-bold">
              Your levels
            </h2>
            <p className="game text-sm text-muted">
              {cleared} safe · {played} of {total} played
            </p>
          </div>
          <ul className="mt-4 grid gap-2">
            {scenarios.map((scenario) => {
              const result = results[scenario.id];
              const levelStars = starsFor(result);
              const level = getLevel(scenario.id);
              const safe = level?.goal ?? scenario.lesson;
              const nodeState = result ? (result.correct ? "is-safe" : "is-caught") : "";
              return (
                <li key={scenario.id}>
                  <Link
                    href={`/drills/${scenario.id}`}
                    className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-mint-2"
                  >
                    <span className={`path-node ${nodeState}`} aria-hidden="true">
                      {result ? (
                        result.correct ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <X size={18} strokeWidth={3} />
                        )
                      ) : (
                        scenario.number
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{scenario.title}</span>
                      {result && !result.correct ? (
                        <span className="mt-0.5 block text-sm leading-snug text-muted">Next time: {safe}</span>
                      ) : !result ? (
                        <span className="block text-sm text-muted">Not played yet</span>
                      ) : null}
                    </span>
                    {result ? (
                      <span className="flex shrink-0 gap-0.5" aria-label={`${levelStars} of 3 stars`}>
                        {[0, 1, 2].map((i) => (
                          <Star key={i} size={16} className={i < levelStars ? "fill-sun text-sun" : "text-[#c7d4d1]"} aria-hidden="true" />
                        ))}
                      </span>
                    ) : (
                      <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-1 pt-4">
            <Link href="/toolkit#checklist" className="btn-ghost">
              See the 6 safety rules
            </Link>
            {confirmClear ? (
              <span className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted">Clear everything and start again?</span>
                <button
                  type="button"
                  className="min-h-11 font-semibold text-danger"
                  onClick={() => {
                    clearProgress();
                    setConfirmClear(false);
                  }}
                >
                  Yes, start again
                </button>
                <button type="button" className="min-h-11 text-muted" onClick={() => setConfirmClear(false)}>
                  Keep it
                </button>
              </span>
            ) : (
              <button type="button" className="min-h-11 text-sm text-muted underline" onClick={() => setConfirmClear(true)}>
                Start again
              </button>
            )}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

function Tile({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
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
