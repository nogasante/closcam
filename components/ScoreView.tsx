"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Share2 } from "lucide-react";
import { summarise } from "@/lib/scoring";
import { getScenarios } from "@/lib/scenarios";
import { clearProgress, useProgress, useProtectSteps } from "@/lib/storage";
import { CountUp } from "./motion/CountUp";
import { PageShell } from "./PageShell";
import { SiteFooter } from "./SiteHeader";

export function ScoreView({ total }: { total: number }) {
  const reduce = useReducedMotion();
  const progress = useProgress();
  const summary = summarise(progress, total);
  const scenarios = getScenarios();
  const protect = useProtectSteps();
  const protectCorrect = ["p-pin", "p-code", "p-call", "p-recover"].filter((id) => protect[id]?.correct).length;
  const [confirmClear, setConfirmClear] = useState(false);
  const [shared, setShared] = useState(false);

  async function share() {
    const text = `I stayed safe in ${summary.correct} of ${summary.total} fake mobile money scams on CloScam. Can you beat that?`;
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
      <div className="grid gap-8 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-12">
        <section className="lift self-start overflow-hidden" aria-labelledby="score-title">
          <div className="bg-ink px-6 py-6 text-paper">
            <p className="eyebrow text-[#c9c1b2]">Your results</p>
            <h1 id="score-title" className="sr-only">
              Your results
            </h1>
            <p className="display mt-2 text-[88px] leading-none font-extrabold tracking-tight">
              <CountUp to={summary.correct} />
              <span className="text-[44px] text-[#c9c1b2]">/{summary.total}</span>
            </p>
            <p className="mt-2 font-semibold">stayed safe on the first try</p>
          </div>
          <div className="grid gap-4 px-6 py-6">
            {summary.percentage === null ? (
              <p>
                {summary.attempted} of {summary.total} drills tried so far. Finish all ten for your full score.
              </p>
            ) : null}
            {summary.band ? <p className="text-[17px] leading-relaxed">{summary.band}</p> : null}
            <p className="mono text-sm text-muted">WhatsApp lock steps right: {protectCorrect} of 4</p>
            <div className="grid gap-3">
              <button type="button" className="btn btn-primary" onClick={share}>
                <Share2 size={18} aria-hidden="true" />
                {shared ? "Copied. Paste it to a friend" : "Challenge a friend"}
              </button>
              <Link href="/toolkit#checklist" className="btn btn-secondary">
                Keep the six rules
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="list-title">
          <p className="eyebrow">Drill by drill</p>
          <h2 id="list-title" className="mt-2 text-3xl">
            Where you stood
          </h2>
          <ul className="mt-6 grid gap-3">
            {scenarios.map((scenario, index) => {
              const result = progress.results[scenario.id];
              const safe = scenario.choices.find((choice) => choice.correct)?.text ?? scenario.lesson;
              const state = result ? (result.correct ? "is-safe" : "is-caught") : "";
              return (
                <motion.li
                  key={scenario.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.04 * index }}
                >
                  <Link
                    href={`/drills/${scenario.id}`}
                    className="lift-soft flex items-start gap-4 px-4 py-3 transition-colors hover:border-edge"
                  >
                    <span className={`path-node text-sm ${state}`} aria-hidden="true">
                      {String(scenario.number).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-extrabold">{scenario.title}</span>
                        <span className={`chip ${result ? (result.correct ? "chip-safe" : "chip-caught") : "chip-open"}`}>
                          {result ? (result.correct ? "Stayed safe" : "Got caught") : "Not tried"}
                        </span>
                      </span>
                      {result && !result.correct ? (
                        <span className="mt-1 block text-sm text-muted">Safe move: {safe}</span>
                      ) : null}
                    </span>
                    <ArrowRight size={18} className="mt-2 shrink-0 text-muted" aria-hidden="true" />
                  </Link>
                </motion.li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/#drills" className="btn-ghost">
              Back to the drills
            </Link>
            {confirmClear ? (
              <span className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted">Start again from zero?</span>
                <button
                  type="button"
                  className="min-h-11 font-bold text-danger"
                  onClick={() => {
                    clearProgress();
                    setConfirmClear(false);
                  }}
                >
                  Yes, clear my score
                </button>
                <button type="button" className="min-h-11 text-muted" onClick={() => setConfirmClear(false)}>
                  Keep it
                </button>
              </span>
            ) : (
              <button type="button" className="min-h-11 text-sm text-muted underline" onClick={() => setConfirmClear(true)}>
                Clear score
              </button>
            )}
          </div>
        </section>
      </div>
      <SiteFooter />
    </PageShell>
  );
}
