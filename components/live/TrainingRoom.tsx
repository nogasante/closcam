"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpenCheck,
  AlertTriangle,
  ArrowRight,
  BatteryMedium,
  Check,
  CheckCheck,
  Heart,
  HeartCrack,
  Lightbulb,
  MapPin,
  MessageSquare,
  Phone,
  PhoneOff,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Smartphone,
  Square,
  Star,
  Timer,
  Trophy,
  UserRound,
  Volume2,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { ChannelIcon } from "@/components/game/ChannelIcon";
import { CHECKLIST } from "@/lib/checklist";
import { LEVEL_SECONDS, MAX_HEARTS, pointsFor, starsFor } from "@/lib/game";
import { CHANNEL_LABELS, getLevel, type Level, type Screen } from "@/lib/levels";
import { lossTone, markTone } from "@/lib/live/sound";
import { nextScenarioId } from "@/lib/scenarios";
import { shuffleChoices } from "@/lib/shuffle";
import { canSpeak, speak, stopSpeaking } from "@/lib/speak";
import { recordFirstTry, recordRefill, useMounted } from "@/lib/storage";
import { useGame } from "@/lib/useGame";
import type { DrillResult, Scenario } from "@/lib/types";
import { CloseLevel, ConsoleFrame } from "@/components/console/ConsoleFrame";

const KEYS = ["A", "B", "C", "D"];

function clockColour(seconds: number): string {
  if (seconds > 30) return "var(--green)";
  if (seconds > 10) return "var(--sun)";
  return "var(--pop)";
}

/** Everything on the scam screen, as one piece of text to read aloud. */
function screenText(screen: Screen): string {
  switch (screen.channel) {
    case "whatsapp":
      return [
        screen.status ? `Status: ${screen.status}` : "",
        screen.notice ? `A text arrives: ${screen.notice.translation ?? screen.notice.text}` : "",
        `WhatsApp message from ${screen.contact}.`,
        ...screen.messages.map((line) => line.text),
      ]
        .filter(Boolean)
        .join(" ");
    case "sms":
      return [`Text messages from ${screen.sender}.`, ...screen.messages.map((line) => line.text)].join(" ");
    case "call":
      return [`A phone call from ${screen.caller}. They say:`, ...screen.says].join(" ");
    case "ussd":
      return [`${screen.lead.from}: ${screen.lead.text}`, "The menu on your phone says:", ...screen.lines].join(" ");
    case "prompt":
      return [`A text says: ${screen.lead.text}`, "Then a box pops up. It says:", ...screen.lines].join(" ");
    case "inperson":
      return `${screen.who} at the ${screen.place.toLowerCase()} says: ${screen.says}`;
  }
}

export function TrainingRoom({ scenario }: { scenario: Scenario }) {
  const level = getLevel(scenario.id);
  const mounted = useMounted();
  const { input, state } = useGame();
  if (!level) return null;
  const blocked = mounted && state.hearts === 0 && !input.results[level.id];
  if (blocked) return <OutOfHearts scenario={scenario} level={level} />;
  return <LevelPlay key={level.id} level={level} scenario={scenario} />;
}

function OutOfHearts({ scenario, level }: { scenario: Scenario; level: Level }) {
  return (
    <ConsoleFrame
      kicker={`Level ${scenario.number} of 10 · ${CHANNEL_LABELS[level.channel]}`}
      title={scenario.title}
      brief={level.setup}
      objective={level.goal}
      flags={[]}
      progress="Levels you already played stay open for practice."
    >
      <div className="device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))]">
        <div className="flex items-center px-2 pt-2">
          <CloseLevel />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
          <div className="text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-danger-wash">
              <HeartCrack size={40} className="text-heart" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-[28px] leading-tight font-bold">Oh no, you’re out of hearts</h1>
            <p className="mt-2 text-[17px] text-muted">Read these 6 rules and get all {MAX_HEARTS} hearts back.</p>
          </div>
          <ol className="mt-5 grid gap-3">
            {CHECKLIST.map((item, index) => (
              <li key={item.title} className="flex gap-3 rounded-2xl bg-paper px-4 py-3">
                <span className="game flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green text-[15px] font-bold text-white">
                  {index + 1}
                </span>
                <span className="text-[17px] leading-snug font-semibold">{item.title}</span>
              </li>
            ))}
          </ol>
          <button type="button" className="btn btn-play mt-5 text-[18px]" onClick={() => recordRefill()}>
            <Heart size={20} className="fill-heart text-heart" aria-hidden="true" />
            Done reading. Give me my hearts
          </button>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function LevelPlay({ level, scenario }: { level: Level; scenario: Scenario }) {
  const reduce = useReducedMotion();
  const { input, state } = useGame();
  const mounted = useMounted();
  const [seconds, setSeconds] = useState(LEVEL_SECONDS);
  const [hint, setHint] = useState(false);
  const [reading, setReading] = useState(false);
  const [shake, setShake] = useState(false);
  const [run, setRun] = useState<{ result: DrillResult; practice: boolean; choiceId: string } | null>(null);
  const [picked, setPicked] = useState<{ id: string; correct: boolean } | null>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const ordered = useMemo(
    () =>
      shuffleChoices(
        level.id,
        level.choices.map((item) => ({ id: item.id, text: item.label, correct: item.correct })),
      ),
    [level.id, level.choices],
  );

  /* The clock runs while you decide, and waits while the phone reads to you. */
  useEffect(() => {
    if (run || reading || picked) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [run, reading, picked]);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (run) sheet.current?.scrollTo({ top: 0 });
  }, [run]);

  function choose(id: string) {
    if (run || picked) return;
    const chosen = level.choices.find((item) => item.id === id);
    if (!chosen) return;
    stopSpeaking();
    setReading(false);
    const practice = Boolean(input.results[level.id]);
    const result: DrillResult = { correct: chosen.correct, at: new Date().toISOString(), secondsLeft: seconds, hint };
    if (!practice) recordFirstTry(level.id, chosen.correct, { secondsLeft: seconds, hint });
    if (chosen.correct) {
      markTone();
    } else {
      lossTone();
      if (!reduce && navigator.vibrate) navigator.vibrate([30, 50, 30]);
      setShake(true);
      window.setTimeout(() => setShake(false), 420);
    }
    setPicked({ id, correct: chosen.correct });
    window.setTimeout(() => setRun({ result, practice, choiceId: id }), reduce ? 0 : 750);
  }

  function readAloud() {
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    const options = ordered.map((item, index) => `${KEYS[index]}. ${item.text}.`).join(" ");
    setReading(true);
    speak(`${screenText(level.screen)} What do you do? ${options}`, () => setReading(false));
  }

  const played = Object.keys(input.results).length;
  const nextId = nextScenarioId(level.id);
  const timeUp = seconds === 0 && !run;
  const showSigns = hint || Boolean(run);
  const chosen = run ? level.choices.find((item) => item.id === run.choiceId) ?? null : null;

  return (
    <ConsoleFrame
      kicker={`Level ${scenario.number} of 10 · ${CHANNEL_LABELS[level.channel]}`}
      title={scenario.title}
      brief={level.setup}
      objective={level.goal}
      flags={showSigns ? level.signs.map((detail) => ({ label: "Sign", detail })) : []}
      progress={`${played} of 10 levels played. ${
        input.results[level.id]
          ? "This level is already on your score, so this run is practice."
          : "Your first answer here goes on your score."
      }`}
    >
      <div
        className={`device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))] ${shake ? "shake" : ""}`}
      >
        <div className="device-screen relative">
          {/* Game bar */}
          <div className="relative z-10 bg-card px-2 pt-2 pb-2.5">
            <div className="flex items-center gap-1">
              <CloseLevel />
              <div className="min-w-0 flex-1 px-1">
                <p className="flex items-center gap-1.5 text-[13px] leading-tight font-semibold text-muted">
                  <ChannelIcon channel={level.channel} size={18} />
                  Level {scenario.number} of 10 · {CHANNEL_LABELS[level.channel]}
                </p>
                <p className="mt-0.5 truncate text-[18px] leading-tight font-bold">{scenario.title}</p>
              </div>
              <span className="pill gap-2 px-3 shadow-none">
                <span className="inline-flex items-center gap-1" aria-label={`${state.hearts} of ${MAX_HEARTS} hearts`}>
                  <Heart size={17} className="fill-heart text-heart" aria-hidden="true" />
                  {state.hearts}
                </span>
                <span className="h-4 w-px bg-line" aria-hidden="true" />
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: !run && seconds <= 10 ? "var(--miss)" : undefined }}
                  aria-label={`${run ? run.result.secondsLeft : seconds} seconds left`}
                >
                  <Timer size={17} aria-hidden="true" />
                  {run ? run.result.secondsLeft : seconds}
                </span>
              </span>
            </div>
            <div className="clock-track mx-1 mt-2.5" aria-hidden="true">
              <span
                className="clock-fill"
                style={{
                  width: `${((run ? run.result.secondsLeft ?? 0 : seconds) / LEVEL_SECONDS) * 100}%`,
                  background: clockColour(seconds),
                }}
              />
            </div>
          </div>

          {/* The scam, the way it really arrives */}
          <div className={`min-h-0 flex-1 overflow-y-auto ${run ? "hidden" : ""}`}>
            <ScamScreen screen={level.screen} clock={level.clock} onPick={choose} />
          </div>

          {/* Answer sheet */}
          <div
            ref={sheet}
            className={`reply-sheet overflow-y-auto px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] ${
              run ? "min-h-0 flex-1" : "max-h-[52%] shrink-0"
            }`}
          >
            {!run ? (
              <div className="grid gap-2.5">
                {timeUp ? (
                  <p className="rounded-2xl bg-sun-wash px-3 py-2.5 text-[16px]" role="status">
                    <span className="font-semibold">Time’s up!</span> Scammers rush you on purpose. Take your time, then choose.
                  </p>
                ) : null}
                {mounted && played === 0 && !timeUp && !hint ? (
                  <p className="rounded-2xl bg-sun-wash px-3 py-2.5 text-[15px] leading-snug">
                    <span className="font-semibold">This is how the scam looks on a real phone.</span> Read it, then pick
                    A, B or C. Tap Exit any time to leave.
                  </p>
                ) : null}
                {hint ? (
                  <div className="rounded-2xl bg-mint-2 px-3 py-2.5 text-[16px]" role="status">
                    <p className="flex items-center gap-2 font-semibold text-green">
                      <Lightbulb size={18} aria-hidden="true" />
                      Watch out for:
                    </p>
                    <ul className="mt-1 grid gap-1">
                      {level.signs.map((text) => (
                        <li key={text} className="flex gap-2">
                          <AlertTriangle size={16} className="mt-[4px] shrink-0 text-danger" aria-hidden="true" />
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="flex items-center gap-2 px-1">
                  <p className="flex-1 text-[18px] font-bold whitespace-nowrap">What do you do?</p>
                  {mounted && canSpeak() ? (
                    <button
                      type="button"
                      className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-mint-2 px-3 text-[14px] font-semibold text-green"
                      onClick={readAloud}
                      aria-pressed={reading}
                    >
                      {reading ? <Square size={15} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
                      {reading ? "Stop" : "Read it"}
                    </button>
                  ) : null}
                  {!hint ? (
                    <button
                      type="button"
                      className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full bg-sun-wash px-3 text-[14px] font-semibold text-[#7a5600]"
                      onClick={() => setHint(true)}
                      aria-label="Help: show the warning signs. You can win 2 stars at most after this."
                    >
                      <Lightbulb size={18} aria-hidden="true" />
                      Help
                    </button>
                  ) : null}
                </div>
                {ordered.map((item, index) => {
                  const mark = picked ? (picked.id === item.id ? (picked.correct ? "is-right" : "is-wrong") : "is-dim") : "";
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`reply-choice ${mark}`}
                      onClick={() => choose(item.id)}
                      disabled={Boolean(picked) && picked?.id !== item.id}
                    >
                      <span className="choice-key" aria-hidden="true">
                        {mark === "is-right" ? (
                          <Check size={20} strokeWidth={3} />
                        ) : mark === "is-wrong" ? (
                          <X size={20} strokeWidth={3} />
                        ) : (
                          KEYS[index]
                        )}
                      </span>
                      <span>{item.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <Result
                scenario={scenario}
                level={level}
                run={run}
                outcome={chosen?.outcome ?? ""}
                loss={chosen?.loss}
                nextId={nextId}
              />
            )}
          </div>
        </div>
      </div>
    </ConsoleFrame>
  );
}

/* ---------- The six kinds of scam screen ---------- */

const BAR: Record<Screen["channel"], { bg: string; dark: boolean }> = {
  whatsapp: { bg: "#075e54", dark: true },
  sms: { bg: "#f2f6f5", dark: false },
  call: { bg: "#0e3f43", dark: true },
  ussd: { bg: "#20292a", dark: true },
  prompt: { bg: "#2b5d61", dark: true },
  inperson: { bg: "#f3ede1", dark: false },
};

/** The top strip of a phone: time, signal, wifi, battery. */
function PhoneStatus({ clock, channel }: { clock: string; channel: Screen["channel"] }) {
  const { bg, dark } = BAR[channel];
  return (
    <div
      className={`flex items-center justify-between px-4 pt-1.5 pb-1 text-[13px] font-semibold ${dark ? "text-white" : "text-ink"}`}
      style={{ background: bg }}
      aria-hidden="true"
    >
      <span className="game">{clock}</span>
      <span className="flex items-center gap-1.5">
        <Signal size={14} strokeWidth={2.5} />
        <Wifi size={14} strokeWidth={2.5} />
        <BatteryMedium size={18} strokeWidth={2} />
      </span>
    </div>
  );
}

function ScamScreen({ screen, clock, onPick }: { screen: Screen; clock: string; onPick: (id: string) => void }) {
  return (
    <div className="flex min-h-full flex-col">
      {screen.channel !== "inperson" ? <PhoneStatus clock={clock} channel={screen.channel} /> : null}
      <div className="flex flex-1 flex-col">
        <ScamBody screen={screen} clock={clock} onPick={onPick} />
      </div>
    </div>
  );
}

function ScamBody({ screen, clock, onPick }: { screen: Screen; clock: string; onPick: (id: string) => void }) {
  switch (screen.channel) {
    case "whatsapp":
      return <WhatsAppScreen screen={screen} clock={clock} />;
    case "sms":
      return <SmsScreen screen={screen} />;
    case "call":
      return <CallScreen screen={screen} onHangUp={() => onPick("hangup")} />;
    case "ussd":
      return <UssdScreen screen={screen} onPick={onPick} />;
    case "prompt":
      return <PromptScreen screen={screen} onPick={onPick} />;
    case "inperson":
      return <InPersonScreen screen={screen} />;
  }
}

function Arrive({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.25, delay: reduce ? 0 : delay, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}

function WhatsAppScreen({ screen, clock }: { screen: Extract<Screen, { channel: "whatsapp" }>; clock: string }) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center gap-3 bg-[#075e54] px-3 pt-1 pb-2.5 text-white">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[18px] font-bold ${
            screen.saved ? "bg-[#f5b301] text-[#2b1d00]" : "bg-white/20"
          }`}
        >
          {screen.saved ? screen.contact.slice(0, 1) : <UserRound size={24} aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[18px] leading-tight font-semibold">
            {screen.saved ? screen.contact : `~ ${screen.contact}`}
          </span>
          <span className="block text-[13px] text-white/80">{screen.saved ? "online" : "Not in your contacts"}</span>
        </span>
        <Phone size={20} className="opacity-80" aria-hidden="true" />
      </header>
      <div className="chat-wall flex-1 space-y-2.5 px-3 py-3">
        {screen.notice ? (
          <Arrive>
            <div className="rounded-2xl bg-card px-3 py-2.5 shadow-[0_8px_24px_rgba(15,82,87,0.18)]">
              <p className="flex items-center gap-2 text-[13px] font-bold text-muted">
                <MessageSquare size={15} aria-hidden="true" />
                Text from {screen.notice.sender}
              </p>
              <p className="mt-1 text-[17px] leading-snug">{screen.notice.text}</p>
              {screen.notice.translation ? (
                <p className="mt-1.5 rounded-lg bg-paper px-2 py-1 text-[14px] text-muted">
                  It means: {screen.notice.translation}
                </p>
              ) : null}
            </div>
          </Arrive>
        ) : null}
        {screen.status ? (
          <Arrive>
            <div className="rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#db2777] px-4 py-6 text-center text-white shadow-md">
              <p className="text-[12px] font-semibold tracking-wide uppercase opacity-85">{screen.contact} posted a status</p>
              <p className="mt-1.5 text-[22px] leading-tight font-bold">{screen.status}</p>
            </div>
          </Arrive>
        ) : null}
        {screen.history?.map((line) => (
          <p key={line.text} className={`bubble text-[16px] opacity-70 ${line.from === "you" ? "bubble-you" : "bubble-them"}`}>
            <span className="mb-0.5 block text-[12px] text-muted">{line.time}</span>
            {line.text}
          </p>
        ))}
        {screen.history ? (
          <p className="mx-auto w-fit rounded-lg bg-card/90 px-2.5 py-1 text-[12px] font-semibold text-muted shadow-sm">TODAY</p>
        ) : null}
        {screen.messages.map((line, index) => (
          <Arrive key={line.text} delay={0.25 + index * 0.35}>
            <p className={`bubble text-[17px] ${line.from === "you" ? "bubble-you" : "bubble-them"}`}>
              {line.text}
              <span className="bubble-time mt-1 flex items-center justify-end gap-1 text-[12px]">
                <span className="game">{clock}</span>
                {line.from === "you" ? <CheckCheck size={12} aria-hidden="true" /> : null}
              </span>
            </p>
          </Arrive>
        ))}
      </div>
    </div>
  );
}

function SmsScreen({ screen }: { screen: Extract<Screen, { channel: "sms" }> }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-card">
      <header className="flex flex-col items-center gap-1 border-b border-line bg-paper px-3 pt-1 pb-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9aa9a7] text-white">
          <UserRound size={26} aria-hidden="true" />
        </span>
        <span className="text-[18px] font-semibold">{screen.sender}</span>
        <span className="text-[13px] text-muted">Text message · Not in your contacts</span>
      </header>
      <div className="flex-1 space-y-3 px-3 py-4">
        {screen.messages.map((line, index) => (
          <Arrive key={line.text} delay={index * 0.4}>
            <p className="game mb-1 text-center text-[12px] text-muted">Today {line.time}</p>
            <p className="max-w-[88%] rounded-[20px] rounded-bl-md bg-[#e9eded] px-4 py-2.5 text-[17px] leading-snug">
              {line.text}
            </p>
          </Arrive>
        ))}
      </div>
    </div>
  );
}

function CallScreen({ screen, onHangUp }: { screen: Extract<Screen, { channel: "call" }>; onHangUp: () => void }) {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center bg-gradient-to-b from-[#0e3f43] to-[#082527] px-5 pt-5 pb-5 text-white">
      <div className="flex w-full items-center gap-4">
        <span className="call-ring flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/15">
          <UserRound size={32} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[22px] leading-tight font-bold">{screen.caller}</span>
          <span className="game block text-[15px] text-white/75">{screen.number}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[14px] text-mint">
            <span className="h-2 w-2 animate-pulse rounded-full bg-mint" aria-hidden="true" /> On the call
          </span>
        </span>
      </div>
      <div className="mt-4 w-full rounded-2xl bg-white/10 px-4 py-3">
        <p className="text-[12px] font-semibold tracking-wide text-white/60 uppercase">The caller says</p>
        {screen.says.map((line, index) => (
          <Arrive key={line} delay={0.2 + index * 0.5}>
            <p className="mt-1.5 text-[17px] leading-snug">“{line}”</p>
          </Arrive>
        ))}
      </div>
      <button
        type="button"
        onClick={onHangUp}
        className="mt-4 flex flex-col items-center gap-1 text-[14px] font-semibold"
        aria-label="Hang up"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e0475b] shadow-lg">
          <PhoneOff size={28} aria-hidden="true" />
        </span>
        Hang up
      </button>
    </div>
  );
}

function UssdScreen({ screen, onPick }: { screen: Extract<Screen, { channel: "ussd" }>; onPick: (id: string) => void }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#20292a] px-4 py-4">
      <Arrive>
        <p className="rounded-2xl bg-white/10 px-3 py-2.5 text-[15px] leading-snug text-white">
          <span className="block text-[12px] font-semibold tracking-wide text-white/60 uppercase">{screen.lead.from}</span>
          {screen.lead.text}
        </p>
      </Arrive>
      <p className="mt-4 text-center text-[14px] text-white/60">You dialled</p>
      <p className="game text-center text-[16px] break-all text-white/90">{screen.dialled}</p>
      <Arrive delay={0.4}>
        <div className="mx-auto mt-3 w-full max-w-[320px] overflow-hidden rounded-xl bg-[#f4f4f2] shadow-2xl">
          <div className="game px-4 pt-4 pb-3 text-[18px] leading-relaxed text-[#1b1b1b]">
            {screen.lines.map((line, index) => (
              <p key={line} className={index === 0 ? "font-bold" : ""}>
                {line}
              </p>
            ))}
            <div className="mt-2 flex h-11 items-center rounded-md border-2 border-[#0f5257] bg-white px-2" aria-hidden="true">
              <span className="h-6 w-[2px] animate-pulse bg-[#0f5257]" />
            </div>
          </div>
          <div className="grid grid-cols-2 border-t border-[#ccc] text-[17px] font-bold">
            <button type="button" className="min-h-12 border-r border-[#ccc] text-[#b52b3f]" onClick={() => onPick("cancel")}>
              Cancel
            </button>
            <button type="button" className="min-h-12 text-[#0f5257]" onClick={() => onPick("pin")}>
              Send
            </button>
          </div>
        </div>
      </Arrive>
    </div>
  );
}

function PromptScreen({ screen, onPick }: { screen: Extract<Screen, { channel: "prompt" }>; onPick: (id: string) => void }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-gradient-to-b from-[#2b5d61] to-[#163c3f] px-4 py-4">
      <Arrive>
        <div className="rounded-2xl bg-white/95 px-3 py-2.5 shadow-lg">
          <p className="flex items-center gap-2 text-[13px] font-bold text-muted">
            <MessageSquare size={15} aria-hidden="true" />
            Text from {screen.lead.sender}
          </p>
          <p className="mt-1 text-[16px] leading-snug">{screen.lead.text}</p>
        </div>
      </Arrive>
      <Arrive delay={0.6}>
        <div className="mx-auto mt-6 w-full max-w-[320px] overflow-hidden rounded-3xl bg-card shadow-2xl">
          <div className="px-5 pt-5 pb-4 text-center">
            <p className="text-[14px] font-bold tracking-wide text-green uppercase">{screen.title}</p>
            {screen.lines.map((line, index) => (
              <p key={line} className={index === 0 ? "mt-2 text-[28px] leading-tight font-bold" : index === screen.lines.length - 1 ? "mt-3 text-[16px] text-muted" : "mt-1 text-[17px] font-semibold"}>
                {line}
              </p>
            ))}
            <div className="mx-auto mt-3 flex justify-center gap-2" aria-hidden="true">
              {[0, 1, 2, 3].map((dot) => (
                <span key={dot} className="h-3.5 w-3.5 rounded-full border-2 border-line" />
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 border-t border-line text-[17px] font-bold">
            <button type="button" className="min-h-14 border-r border-line text-miss" onClick={() => onPick("cancel")}>
              Cancel
            </button>
            <button type="button" className="min-h-14 text-green" onClick={() => onPick("pin")}>
              Approve
            </button>
          </div>
        </div>
      </Arrive>
    </div>
  );
}

function InPersonScreen({ screen }: { screen: Extract<Screen, { channel: "inperson" }> }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-gradient-to-b from-[#f7efe0] to-[#efe2c8] px-4 py-5">
      <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[#7a5600]">
        <MapPin size={16} aria-hidden="true" />
        {screen.place}
      </p>
      <div className="mx-auto mt-4 w-full max-w-[300px] rounded-xl border-4 border-[#2b1d00] bg-sun px-3 py-2 text-center text-[#2b1d00] shadow-md" aria-hidden="true">
        <p className="game text-[18px] font-bold tracking-wide">MOBILE MONEY</p>
        <p className="text-[13px] font-semibold">Cash in · Cash out · Send</p>
      </div>
      <div className="mt-5 flex items-end gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#d9822b] text-white">
          <UserRound size={36} aria-hidden="true" />
        </span>
        <Arrive delay={0.3}>
          <p className="relative rounded-3xl rounded-bl-md bg-card px-4 py-3 text-[18px] leading-snug shadow-sm">
            <span className="mb-0.5 block text-[12px] font-semibold tracking-wide text-muted uppercase">{screen.who} says</span>
            “{screen.says}”
          </p>
        </Arrive>
      </div>
      <p className="mt-auto flex items-center gap-2 self-end rounded-2xl bg-card px-3 py-2 pt-2 text-[15px] font-semibold shadow-sm">
        <Smartphone size={18} className="text-green" aria-hidden="true" />
        Your phone, with your MoMo money in it
      </p>
    </div>
  );
}

/* ---------- After you answer ---------- */

function Result({
  scenario,
  level,
  run,
  outcome,
  loss,
  nextId,
}: {
  scenario: Scenario;
  level: Level;
  run: { result: DrillResult; practice: boolean };
  outcome: string;
  loss?: number;
  nextId: string | null;
}) {
  const reduce = useReducedMotion();
  const { state } = useGame();
  const correct = run.result.correct;
  const stars = starsFor(run.result);
  const points = pointsFor(run.result);
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      role="status"
    >
      <div className={`rounded-3xl px-4 pt-5 pb-4 text-center ${correct ? "bg-green text-white" : "bg-danger-wash"}`}>
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${correct ? "bg-white/15" : "bg-danger text-white"}`}
        >
          {correct ? <ShieldCheck size={30} aria-hidden="true" /> : <ShieldAlert size={30} aria-hidden="true" />}
        </span>
        <p className="mt-2 text-[28px] leading-tight font-bold">{correct ? "Nice one! You stayed safe." : "Ei! They got you."}</p>
        {!correct && loss ? (
          <p className="game mt-1 text-[22px] font-bold text-miss">−GHS {loss.toLocaleString("en-GH")}</p>
        ) : null}
        <p className={`mt-2 text-[17px] leading-snug ${correct ? "text-white/90" : ""}`}>{outcome}</p>
        {correct ? (
          <div className="mt-3 flex justify-center gap-1.5" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                initial={reduce ? false : { scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: reduce ? 0 : 0.15 + index * 0.15, type: "spring", stiffness: 500, damping: 18 }}
              >
                <Star size={36} className={index < stars ? "fill-sun text-sun" : "text-white/30"} aria-hidden="true" />
              </motion.span>
            ))}
          </div>
        ) : null}
        <p className={`game mt-2 flex items-center justify-center gap-3 text-[16px] ${correct ? "text-mint" : "text-miss"}`}>
          {run.practice ? (
            "Practice round, not scored"
          ) : (
            <>
              {correct ? (
                <span className="inline-flex items-center gap-1">
                  <Zap size={16} className="fill-sun text-sun" aria-hidden="true" />+{points} points
                </span>
              ) : null}
              {!correct ? (
                <span className="inline-flex items-center gap-1">
                  <HeartCrack size={16} aria-hidden="true" />
                  {state.hearts} {state.hearts === 1 ? "heart" : "hearts"} left
                </span>
              ) : null}
            </>
          )}
        </p>
        {!correct ? <p className="mt-1 text-[14px] text-muted">Don’t worry, it’s pretend money. Nothing real was sent.</p> : null}
      </div>
      <div className="grid gap-4 px-1 pt-4 pb-1">
        {!correct ? (
          <div className="rounded-2xl bg-safe-wash px-4 py-3">
            <p className="text-[15px] font-semibold text-safe">What to do instead</p>
            <p className="mt-0.5 text-[18px] leading-snug font-semibold">{level.goal}</p>
          </div>
        ) : null}
        <div className="rounded-2xl border-2 border-sun bg-sun-wash px-4 py-3">
          <p className="flex items-center gap-1.5 text-[15px] font-semibold text-[#7a5600]">
            <BookOpenCheck size={17} aria-hidden="true" />
            Lesson learned
          </p>
          <p className="mt-1 text-[19px] leading-snug font-bold">{scenario.lesson}</p>
          <Link href="/score#learned" className="mt-1.5 inline-block text-[14px] font-semibold text-green underline">
            Saved to What you’ve learned
          </Link>
        </div>
        <div>
          <p className="text-[15px] font-semibold text-muted">Warning signs</p>
          <ul className="mt-1.5 grid gap-2">
          {level.signs.map((sign) => (
            <li key={sign} className="flex items-start gap-2 text-[16px]">
              <AlertTriangle size={17} className="mt-[3px] shrink-0 text-danger" aria-hidden="true" />
              <span>{sign}</span>
            </li>
          ))}
          </ul>
        </div>
        <div className="grid gap-2 pt-1">
          {nextId ? (
            <Link href={`/drills/${nextId}`} className="btn btn-play text-[18px]">
              Next level
              <ArrowRight size={20} aria-hidden="true" />
            </Link>
          ) : (
            <Link href="/score" className="btn btn-play text-[18px]">
              <Trophy size={20} aria-hidden="true" />
              See your trophies
            </Link>
          )}
          <Link href="/" className="btn btn-soft">
            Back to all levels
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
