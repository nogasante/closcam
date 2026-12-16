"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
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
  const stars = summary.correct >= 8 ? 3 : summary.correct >= 5 ? 2 : summary.correct > 0 ? 1 : 0;

  return (
    <PageShell>
      <h1 className="text-3xl font-extrabold">Your results</h1>
      <div className="mt-4 flex gap-2" aria-label="Stars">
        {[0, 1, 2].map((index) => {
          const on = index < stars;
          return (
            <motion.span
              key={index}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.15 + index * 0.12 }}
            >
              <Star size={28} className={on ? "fill-green text-green" : "text-line"} aria-hidden="true" />
            </motion.span>
          );
        })}
      </div>
      <p className="t-display nums mt-4">
        <CountUp to={summary.correct} /> / {summary.total}
      </p>
      <p className="mt-1 text-sm text-muted">Stayed safe on the first try</p>
      {summary.percentage !== null ? (
        <p className="mt-3 text-2xl font-bold">{summary.percentage}%</p>
      ) : (
        <p className="mt-3 text-sm">
          {summary.attempted} of {summary.total} drills tried. Finish all 10 to see a percentage.
        </p>
      )}
      {summary.band ? <p className="mt-4">{summary.band}</p> : null}
      <p className="nums mt-4 text-sm text-muted">WhatsApp lock steps right: {protectCorrect} of 4</p>
      <ul className="mt-6 grid gap-4">
        {scenarios.map((scenario, index) => {
          const result = progress.results[scenario.id];
          const safe = scenario.choices.find((choice) => choice.correct)?.text ?? scenario.lesson;
          return (
            <motion.li
              key={scenario.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.05 * index }}
            >
              <Link href={`/drills/${scenario.id}`} className="flex items-start gap-3 rounded-2xl px-2 py-2 hover:bg-white/5">
                <span className={`path-node h-8 w-8 text-sm ${result ? (result.correct ? "is-safe" : "is-caught") : ""}`} aria-hidden="true">
                  {scenario.number}
                </span>
                <span className="min-w-0">
                  <span className="block font-extrabold">{scenario.title}</span>
                  <span className={`mt-0.5 block text-sm ${result ? (result.correct ? "text-safe" : "text-danger") : "text-muted"}`}>
                    {result ? (result.correct ? "Stayed safe" : "Got caught") : "Not tried yet"}
                  </span>
                  {result && !result.correct ? (
                    <span className="mt-0.5 block text-sm text-muted">Safe move: {safe}</span>
                  ) : null}
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
      <div className="mt-6">
        <Link href="/toolkit#checklist" className="btn btn-primary">
          Keep the six rules
        </Link>
        <Link href="/train" className="btn btn-secondary mt-2">
          Back to the drills
        </Link>
      </div>
      <div className="mt-6">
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
          <button type="button" className="min-h-11 text-sm text-muted" onClick={() => setConfirmClear(true)}>
            Clear score
          </button>
        )}
      </div>
      <SiteFooter />
    </PageShell>
  );
}
