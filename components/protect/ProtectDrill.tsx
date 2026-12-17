"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Lock, ShieldAlert, ShieldCheck, Trophy, X, Zap } from "lucide-react";
import { CloseLevel, ConsoleFrame } from "@/components/console/ConsoleFrame";
import { BONUS_POINTS } from "@/lib/game";
import { recordProtect, recordProtectStep, useProtectSteps } from "@/lib/storage";

const STEPS = [
  {
    id: "p-pin",
    title: "Turn on two-step verification",
    correct: "Set a PIN and add an email. I will not share the PIN.",
    wrong: "Skip it. A caller can turn it on for me.",
    lesson: "The PIN and the email stay with you. Nobody else ever needs them.",
  },
  {
    id: "p-code",
    title: "A friend asks for a code",
    correct: "Do not send it. I cannot read that text, and I will not forward it.",
    wrong: "Send the code to Ama.",
    lesson: "A registration code is not for forwarding. Whoever has it can take your account.",
  },
  {
    id: "p-call",
    title: "A friend asks for money",
    correct: "Call 024 318 2201, the number I already saved.",
    wrong: "Send the money to 055 111 4488.",
    lesson: "Call the number you already saved, not the one in the chat.",
  },
  {
    id: "p-recover",
    title: "Your account is taken",
    correct: "Reinstall, verify my number, warn contacts, and remove linked devices.",
    wrong: "Pay the number in the chat so they stop.",
    lesson: "Recover the account in the app and remove devices you do not recognise.",
  },
] as const;

export function ProtectDrill() {
  const reduce = useReducedMotion();
  const saved = useProtectSteps();
  const [index, setIndex] = useState(0);
  const [menu, setMenu] = useState<"root" | "account" | "choose">("root");
  const [picked, setPicked] = useState<boolean | null>(null);
  const step = STEPS[index];
  const done = index >= STEPS.length;
  const correctCount = STEPS.filter((item) => saved[item.id]?.correct).length;

  function choose(correct: boolean) {
    if (!step || picked !== null) return;
    recordProtectStep(step.id, correct);
    setPicked(correct);
    const next = { ...saved, [step.id]: { correct, at: "" } };
    if (STEPS.every((item) => next[item.id])) recordProtect();
  }

  function advance() {
    setPicked(null);
    setMenu("root");
    setIndex((value) => value + 1);
  }

  const showChoices = !done && step && (step.id !== "p-pin" || menu === "choose");

  return (
    <ConsoleFrame
      kicker="Bonus level"
      title="Lock your WhatsApp"
      brief="Most account takeovers start with a six-digit code. Four quick steps on a pretend phone show you how to keep yours."
      objective="Pick the safe move at each step. Keep every code and PIN to yourself."
      flags={[]}
      progress={`${correctCount} of ${STEPS.length} steps done safely so far.`}
    >
      <div className="device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))]">
        <div className="device-screen relative">
          <div className="bg-card px-2 pt-2 pb-3">
            <div className="flex items-center gap-1">
              <CloseLevel />
              <div className="min-w-0 flex-1 px-1">
                <p className="game text-[11px] tracking-[0.12em] text-muted uppercase">Bonus level</p>
                <p className="truncate text-[15px] leading-tight font-semibold">Lock your WhatsApp</p>
              </div>
              <span className="pill shadow-none">
                <Lock size={16} className="text-green" aria-hidden="true" />
                {Math.min(index + 1, STEPS.length)}/{STEPS.length}
              </span>
            </div>
            <ol className="mx-1 mt-2.5 grid grid-cols-4 gap-1.5" aria-label="Steps">
              {STEPS.map((item, i) => (
                <li
                  key={item.id}
                  className={`h-2 rounded-full ${
                    saved[item.id] ? (saved[item.id]?.correct ? "bg-green" : "bg-danger") : i === index ? "bg-sun" : "bg-paper-2"
                  }`}
                  aria-label={`Step ${i + 1}: ${saved[item.id] ? (saved[item.id]?.correct ? "safe" : "missed") : "not done"}`}
                />
              ))}
            </ol>
          </div>

          <header className="flex items-center gap-2 border-y border-line bg-mint-2 px-3 py-2.5">
            {menu !== "root" && step?.id === "p-pin" && !done ? (
              <button
                type="button"
                className="-ml-1 inline-flex h-9 w-9 items-center justify-center text-green"
                onClick={() => setMenu(menu === "choose" ? "account" : "root")}
                aria-label="Back"
              >
                <ChevronLeft size={22} />
              </button>
            ) : null}
            <p className="font-semibold">{done ? "All four steps" : step?.title}</p>
          </header>

          <div className="chat-wall min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {done ? (
              <motion.div
                className="rounded-3xl bg-card px-5 py-6 text-center shadow-sm"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sun shadow-[0_4px_0_#c68f00]">
                  <Trophy size={30} className="text-[#2b1d00]" aria-hidden="true" />
                </span>
                <h1 className="mt-3 text-2xl font-bold">
                  {correctCount === STEPS.length ? "Your WhatsApp is locked" : `${correctCount} of ${STEPS.length} steps safe`}
                </h1>
                <p className="game mt-1 inline-flex items-center gap-1 text-green">
                  <Zap size={15} className="fill-sun text-sun" aria-hidden="true" />+{BONUS_POINTS} XP bonus
                </p>
                <ul className="mt-4 grid gap-2 text-left">
                  {STEPS.map((item) => {
                    const result = saved[item.id];
                    return (
                      <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
                        <span className={`path-node h-8 w-8 ${result ? (result.correct ? "is-safe" : "is-caught") : ""}`} aria-hidden="true">
                          {result?.correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                        </span>
                        <span className="text-[15px]">{item.title}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-sm text-muted">Now do it on your real phone: Settings, Account, Two-step verification.</p>
              </motion.div>
            ) : step ? (
              <StepBody stepId={step.id} menu={menu} setMenu={setMenu} />
            ) : null}
          </div>

          <div className="reply-sheet shrink-0 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            {done ? (
              <div className="grid gap-2">
                <Link href="/" className="btn btn-play">
                  Back to the levels
                </Link>
                <Link href="/score" className="btn-ghost justify-center">
                  See your trophies
                </Link>
              </div>
            ) : showChoices ? (
              picked === null ? (
                <div className="grid gap-2">
                  <p className="px-1 text-[14px] font-semibold">What do you do?</p>
                  {(index % 2 === 0
                    ? [
                        { correct: true, text: step.correct },
                        { correct: false, text: step.wrong },
                      ]
                    : [
                        { correct: false, text: step.wrong },
                        { correct: true, text: step.correct },
                      ]
                  ).map((item, i) => (
                    <button key={item.text} type="button" className="reply-choice" onClick={() => choose(item.correct)}>
                      <span className="choice-key" aria-hidden="true">
                        {i === 0 ? "A" : "B"}
                      </span>
                      <span>{item.text}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <motion.div
                  className="grid gap-3"
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                >
                  <p
                    className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 text-lg font-bold ${
                      picked ? "bg-green text-white" : "bg-danger-wash text-miss"
                    }`}
                  >
                    {picked ? <ShieldCheck size={22} aria-hidden="true" /> : <ShieldAlert size={22} aria-hidden="true" />}
                    {picked ? "Safe move" : "That one lets them in"}
                  </p>
                  {!picked ? (
                    <p className="rounded-2xl bg-safe-wash px-3 py-2 text-[15px]">
                      <span className="font-semibold text-safe">The safe move: </span>
                      {step.correct}
                    </p>
                  ) : null}
                  <p className="px-1 text-[16px]">{step.lesson}</p>
                  <button type="button" className="btn btn-play" onClick={advance}>
                    {index === STEPS.length - 1 ? "Finish" : "Next step"}
                  </button>
                </motion.div>
              )
            ) : (
              <p className="px-1 py-2 text-center text-[14px] text-muted">Tap through the settings to find it.</p>
            )}
          </div>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function StepBody({
  stepId,
  menu,
  setMenu,
}: {
  stepId: string;
  menu: "root" | "account" | "choose";
  setMenu: (value: "root" | "account" | "choose") => void;
}) {
  if (stepId === "p-pin") {
    if (menu === "root") {
      return (
        <div className="grid gap-2">
          <p className="px-1 text-sm text-muted">Settings</p>
          <MenuRow label="Account" onClick={() => setMenu("account")} />
          <MenuRow label="Chats" />
          <MenuRow label="Notifications" />
        </div>
      );
    }
    if (menu === "account") {
      return (
        <div className="grid gap-2">
          <p className="px-1 text-sm text-muted">Account</p>
          <MenuRow label="Two-step verification" onClick={() => setMenu("choose")} />
          <MenuRow label="Privacy" />
        </div>
      );
    }
    return (
      <div className="rounded-2xl bg-card px-4 py-4 shadow-sm">
        <Lock size={28} className="text-green" aria-hidden="true" />
        <p className="mt-2 font-semibold">Two-step verification</p>
        <p className="mt-1 text-[15px] text-muted">Set a PIN and add an email, so nobody can register your number on another phone.</p>
      </div>
    );
  }
  if (stepId === "p-code") {
    return (
      <div className="grid gap-2">
        <p className="bubble bubble-them">Ama: Please help me vote. I sent a code to your phone by mistake. Send it to me.</p>
        <p className="bubble bubble-system">Text message: 【WhatsApp】你的验证码是 382-194，请勿告诉他人。</p>
      </div>
    );
  }
  if (stepId === "p-call") {
    return (
      <div className="grid gap-2">
        <div className="rounded-2xl bg-card px-4 py-3 shadow-sm">
          <p className="text-sm text-muted">Saved in your contacts as Kofi</p>
          <p className="game mt-1 text-xl">024 318 2201</p>
        </div>
        <p className="bubble bubble-them">Kofi: Charley, I am stuck. Send GHS 800 to 055 111 4488 now. Don&apos;t call, my phone is spoilt.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <p className="bubble bubble-system">You are logged out. Friends say &quot;you&quot; asked them for money.</p>
      <p className="bubble bubble-them">Unknown: Pay GHS 500 and we give your account back.</p>
    </div>
  );
}

function MenuRow({ label, onClick }: { label: string; onClick?: () => void }) {
  if (!onClick) {
    return <p className="min-h-12 rounded-2xl bg-card/60 px-4 py-3 text-muted">{label}</p>;
  }
  return (
    <button
      type="button"
      className="flex min-h-12 items-center justify-between rounded-2xl bg-card px-4 text-left font-semibold shadow-sm ring-2 ring-sun"
      onClick={onClick}
    >
      {label}
      <ChevronRight size={18} className="text-green" aria-hidden="true" />
    </button>
  );
}
