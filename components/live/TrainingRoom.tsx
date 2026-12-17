"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCheck,
  ChevronLeft,
  Heart,
  HeartCrack,
  Info,
  Lightbulb,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Star,
  Timer,
  Trophy,
  Video,
  Zap,
} from "lucide-react";
import { scanFlags } from "@/lib/flags";
import { LEVEL_SECONDS, MAX_HEARTS, pointsFor, starsFor } from "@/lib/game";
import { getRoom, TRAINING_BALANCE, type Follow, type Incoming, type Room } from "@/lib/live/rooms";
import { blip, lossTone, markTone } from "@/lib/live/sound";
import { nextScenarioId } from "@/lib/scenarios";
import { shuffleChoices } from "@/lib/shuffle";
import { recordFirstTry, useMounted } from "@/lib/storage";
import { useGame } from "@/lib/useGame";
import type { DrillResult, Scenario } from "@/lib/types";
import { CloseLevel, ConsoleFrame, type FlagEntry } from "@/components/console/ConsoleFrame";

const KEYS = ["A", "B", "C", "D", "E"];

function money(value: number): string {
  return `GHS ${value.toFixed(2)}`;
}

function collect(lines: { text: string; log?: string }[]): FlagEntry[] {
  const entries: FlagEntry[] = [];
  for (const line of lines) {
    if (line.log) entries.push({ label: "Noted", detail: line.log });
    for (const hit of scanFlags(line.text).labels) {
      entries.push({ label: hit.label, detail: hit.detail });
    }
  }
  const seen = new Set<string>();
  return entries.filter((entry) => {
    const key = `${entry.label}:${entry.detail}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function clockColour(seconds: number): string {
  if (seconds > 30) return "var(--green)";
  if (seconds > 15) return "var(--sun)";
  return "var(--pop)";
}

export function TrainingRoom({ scenario }: { scenario: Scenario }) {
  const room = getRoom(scenario.id);
  const mounted = useMounted();
  const { input, state } = useGame();
  if (!room) return null;
  const blocked = mounted && state.hearts === 0 && !input.results[room.id];
  if (blocked) return <OutOfHearts scenario={scenario} room={room} />;
  return <RoomPlay key={room.id} room={room} scenario={scenario} />;
}

function OutOfHearts({ scenario, room }: { scenario: Scenario; room: Room }) {
  return (
    <ConsoleFrame
      kicker={`Level ${scenario.number} of 10`}
      title={scenario.title}
      brief={room.brief}
      objective={room.objective}
      flags={[]}
      progress="Levels you already played stay open for practice."
    >
      <div className="device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))]">
        <div className="flex items-center px-2 pt-2">
          <CloseLevel />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-16 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-danger-wash">
            <HeartCrack size={48} className="text-heart" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-[28px] leading-tight font-bold">You are out of hearts</h1>
          <p className="mt-2 max-w-xs text-muted">
            Read the six safety rules to refill all {MAX_HEARTS}. Then this level opens again.
          </p>
          <div className="mt-6 grid w-full max-w-xs gap-3">
            <Link href="/toolkit#checklist" className="btn btn-primary">
              <BookOpenCheck size={18} aria-hidden="true" />
              Read the rules and refill
            </Link>
            <Link href="/" className="btn btn-soft">
              Back to the levels
            </Link>
          </div>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function RoomPlay({ room, scenario }: { room: Room; scenario: Scenario }) {
  const reduce = useReducedMotion();
  const { input, state } = useGame();
  const [shown, setShown] = useState(0);
  const [followShown, setFollowShown] = useState(0);
  const [trail, setTrail] = useState<Follow[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [siteDone, setSiteDone] = useState(false);
  const [balance, setBalance] = useState(TRAINING_BALANCE);
  const [hit, setHit] = useState(false);
  const [seconds, setSeconds] = useState(LEVEL_SECONDS);
  const [draft, setDraft] = useState("");
  const [shake, setShake] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [smsOpen, setSmsOpen] = useState(false);
  const [headsUp, setHeadsUp] = useState(false);
  const [hint, setHint] = useState(false);
  const [run, setRun] = useState<{ result: DrillResult; practice: boolean } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hideTimer = useRef(0);

  const armHeadsUp = useCallback(() => {
    setHeadsUp(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setHeadsUp(false), reduce ? 1600 : 4500);
  }, [reduce]);

  const option = room.options.find((item) => item.id === picked) ?? null;
  const follow = option?.follow ?? [];
  const siteIndex = follow.findIndex((event) => event.kind === "site");
  const beforeSite = siteIndex === -1 ? follow : follow.slice(0, siteIndex);
  const afterSite = siteIndex === -1 ? [] : follow.slice(siteIndex + 1);
  const playingSite = Boolean(option) && followShown >= beforeSite.length && siteIndex !== -1 && !siteDone;
  const playingAfter = siteDone;
  const followDone =
    Boolean(option) &&
    !playingSite &&
    (playingAfter ? followShown >= afterSite.length : followShown >= beforeSite.length && siteIndex === -1);

  const phase = !option ? (shown >= room.incoming.length ? "choose" : "incoming") : followDone ? "debrief" : "follow";
  const timeUp = seconds === 0 && !option;

  useEffect(() => {
    return () => window.clearTimeout(hideTimer.current);
  }, []);

  useEffect(() => {
    if (phase !== "incoming") return;
    if (shown >= room.incoming.length) return;
    const wait = reduce ? 0 : room.incoming[shown]?.kind === "sms" ? 1400 : 1100;
    const timer = window.setTimeout(() => {
      blip();
      if (!reduce && navigator.vibrate) navigator.vibrate(12);
      if (room.incoming[shown]?.kind === "sms") armHeadsUp();
      setShown((count) => count + 1);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [phase, shown, room.incoming, reduce, armHeadsUp]);

  useEffect(() => {
    if (phase !== "follow" || playingSite || !picked) return;
    const chosen = room.options.find((item) => item.id === picked);
    if (!chosen) return;
    const events = chosen.follow;
    const index = events.findIndex((event) => event.kind === "site");
    const before = index === -1 ? events : events.slice(0, index);
    const after = index === -1 ? [] : events.slice(index + 1);
    const queue = siteDone ? after : before;
    if (followShown >= queue.length) return;
    const event = queue[followShown];
    if (!event) return;
    const wait = reduce ? 0 : event.kind === "chat" ? 900 : 700;
    const timer = window.setTimeout(() => {
      if (event.kind === "balance") {
        setBalance((value) => value + event.delta);
        setHit(true);
        lossTone();
        window.setTimeout(() => setHit(false), 400);
      } else {
        blip();
        if (event.kind === "sms") armHeadsUp();
      }
      setTrail((items) => [...items, event]);
      setFollowShown((count) => count + 1);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [phase, playingSite, followShown, siteDone, picked, reduce, room.options, armHeadsUp]);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [shown, trail.length, phase, playingSite, reduce, hint, timeUp]);

  /* The level clock runs while you decide. */
  useEffect(() => {
    if (phase !== "choose") return;
    const timer = window.setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const ordered = useMemo(
    () =>
      shuffleChoices(
        room.id,
        room.options.map((item) => ({ id: item.id, text: item.label, correct: item.correct })),
      ),
    [room.id, room.options],
  );

  const visibleIncoming = room.incoming.slice(0, shown);
  const bannerSms = [...visibleIncoming, ...trail].reverse().find((item) => item.kind === "sms");
  const smsKey = bannerSms && bannerSms.kind === "sms" ? bannerSms.text : "";
  const visibleFollow = trail.filter((event) => event.kind !== "balance");
  const flags = collect([
    ...visibleIncoming.map((line) => ({ text: line.text, log: line.log })),
    ...visibleFollow.map((line) =>
      line.kind === "chat" || line.kind === "sms" ? { text: line.text, log: line.log } : { text: "", log: undefined },
    ),
  ]);

  const played = Object.keys(input.results).length;
  const site = follow.find((event) => event.kind === "site");

  function choose(id: string) {
    if (picked) return;
    const chosen = room.options.find((item) => item.id === id);
    if (!chosen) return;
    const practice = Boolean(input.results[room.id]);
    const result: DrillResult = { correct: chosen.correct, at: new Date().toISOString(), secondsLeft: seconds, hint };
    if (!practice) recordFirstTry(room.id, chosen.correct, { secondsLeft: seconds, hint });
    setRun({ result, practice });
    if (chosen.correct) {
      markTone();
    } else {
      lossTone();
      if (!reduce && navigator.vibrate) navigator.vibrate([18, 40, 18]);
      setShake(true);
      window.setTimeout(() => setShake(false), 420);
    }
    setPicked(id);
    setFollowShown(0);
    setSiteDone(false);
  }

  function onDraft(event: React.FormEvent) {
    event.preventDefault();
    const text = draft.trim().toLowerCase();
    setDraft("");
    if (!text) return;
    const digits = text.replace(/\D/g, "");
    if (digits.length >= 4 || /\b(pin|otp|code)\b/.test(text)) {
      const leak = room.options.find((item) => !item.correct && /pin|code|otp/i.test(item.label));
      choose(leak?.id ?? room.options.find((item) => !item.correct)?.id ?? "");
      return;
    }
    if (/\b(send|transfer|yes|ok|okay|paid)\b/.test(text) && !/\b(not|don't|do not|won't)\b/.test(text)) {
      const send = room.options.find((item) => !item.correct && /send|pay|approve|enter|give/i.test(item.label));
      choose(send?.id ?? "");
      return;
    }
    if (/\b(no|stop|scam|hang|official|menu|won't|will not|do not|don't|call)\b/.test(text)) {
      const safe = room.options.find((item) => item.correct);
      if (safe) choose(safe.id);
    }
  }

  const nextId = nextScenarioId(room.id);
  const followQueue = playingAfter ? afterSite : beforeSite;
  const shownSeconds = phase === "incoming" ? LEVEL_SECONDS : seconds;

  return (
    <ConsoleFrame
      kicker={`Level ${scenario.number} of 10`}
      title={scenario.title}
      brief={room.brief}
      objective={room.objective}
      flags={flags}
      progress={`${played} of 10 levels played. ${
        input.results[room.id]
          ? "This level is already on your score, so this run is practice."
          : "Your first answer here goes on your score."
      }`}
    >
      <div
        className={`device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))] ${hit ? "ring-2 ring-danger" : ""} ${shake ? "shake" : ""}`}
       
      >
        <div className="device-screen relative">
          {/* Game bar */}
          <div className="relative z-10 bg-card px-2 pt-2 pb-2.5">
            <div className="flex items-center gap-1">
              <CloseLevel />
              <div className="min-w-0 flex-1 px-1">
                <p className="game text-[11px] tracking-[0.12em] text-muted uppercase">
                  Level {scenario.number} of 10
                </p>
                <p className="truncate text-[15px] leading-tight font-semibold">{scenario.title}</p>
              </div>
              <span className="pill shadow-none" aria-label={`${state.hearts} of ${MAX_HEARTS} hearts`}>
                <Heart size={16} className="fill-heart text-heart" aria-hidden="true" />
                {state.hearts}
              </span>
              <span
                className="pill shadow-none"
                style={{ color: phase === "choose" && seconds <= 15 ? "var(--miss)" : undefined }}
                aria-label={`${shownSeconds} seconds left`}
              >
                <Timer size={16} aria-hidden="true" />
                {phase === "debrief" || phase === "follow" ? (run ? run.result.secondsLeft : seconds) : shownSeconds}s
              </span>
            </div>
            <div className="clock-track mx-1 mt-2.5" aria-hidden="true">
              <span
                className="clock-fill"
                style={{
                  width: `${((phase === "incoming" ? LEVEL_SECONDS : seconds) / LEVEL_SECONDS) * 100}%`,
                  background: clockColour(seconds),
                }}
              />
            </div>
          </div>

          {/* Chat header */}
          <header className="relative z-10 flex items-center gap-2 border-y border-line bg-mint-2 px-2 py-1.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green text-[15px] font-bold text-white">
              {room.contact.slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate text-[16px] leading-tight font-semibold">{room.contact}</span>
              <span className="block text-[12px] text-muted">online</span>
            </span>
            <span className="inline-flex h-11 w-9 items-center justify-center text-muted" aria-hidden="true">
              <Video size={20} />
            </span>
            <span className="inline-flex h-11 w-9 items-center justify-center text-muted" aria-hidden="true">
              <Phone size={18} />
            </span>
            <button
              type="button"
              className="inline-flex h-11 w-10 items-center justify-center text-green"
              aria-label="Level info"
              onClick={() => setInfoOpen(true)}
            >
              <Info size={20} />
            </button>
          </header>

          {headsUp && bannerSms && bannerSms.kind === "sms" && !smsOpen ? (
            <motion.button
              type="button"
              key={bannerSms.text}
              initial={reduce ? false : { y: -88, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="absolute top-24 right-2 left-2 z-30 flex gap-3 rounded-2xl bg-card px-3 py-2.5 text-left shadow-[0_12px_30px_rgba(15,82,87,0.22)]"
              onClick={() => setSmsOpen(true)}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green text-[11px] font-bold text-white">
                SMS
              </span>
              <span>
                <span className="block text-[13px] font-bold">{bannerSms.sender}</span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{bannerSms.text}</span>
              </span>
            </motion.button>
          ) : null}

          <div ref={scroller} className="chat-wall min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-3">
            {!headsUp && smsKey && !smsOpen && bannerSms && bannerSms.kind === "sms" ? (
              <button
                type="button"
                className="mx-auto flex min-h-11 items-center gap-2 rounded-full bg-card px-4 text-[13px] font-semibold text-green shadow-sm"
                onClick={armHeadsUp}
              >
                Open the text
              </button>
            ) : null}
            <p className="mx-auto w-fit rounded-lg bg-card/80 px-2 py-1 text-[11px] text-muted">Today</p>
            {room.history?.map((line) => (
              <p key={line.text} className={`bubble ${line.from === "you" ? "bubble-you" : "bubble-them"}`}>
                <span className="mb-1 block text-[11px] text-muted">{line.when}</span>
                {line.text}
              </p>
            ))}
            {visibleIncoming.map((line, index) => (
              <Message key={`in-${index}`} line={line} />
            ))}
            {phase === "incoming" && shown < room.incoming.length ? <Typing /> : null}
            {phase === "follow" && !playingSite && followQueue[followShown]?.kind === "chat" ? <Typing /> : null}
            {trail.map((event, index) => (
              <FollowView key={`f-${index}`} event={event} />
            ))}
            {playingSite && site && site.kind === "site" ? (
              <SiteCard
                url={site.url}
                title={site.title}
                body={site.body}
                onClose={() => {
                  setSiteDone(true);
                  setFollowShown(0);
                }}
              />
            ) : null}
          </div>

          {infoOpen ? (
            <div className="absolute inset-0 z-40 flex items-start justify-center bg-[#0a3d41]/40 p-3" onClick={() => setInfoOpen(false)}>
              <div className="mt-24 w-full rounded-3xl bg-card p-5 shadow-lg" onClick={(event) => event.stopPropagation()}>
                <p className="game text-xs tracking-[0.14em] text-muted uppercase">Your goal</p>
                <p className="mt-2 text-[16px] font-medium">{room.objective}</p>
                <p className={`game mt-3 inline-flex rounded-full bg-paper-2 px-3 py-1 text-[13px] ${hit ? "text-miss" : ""}`}>
                  Training balance {money(balance)}
                </p>
                <p className="mt-3 text-sm text-muted">The money here is pretend. Nothing real is ever sent.</p>
                <button type="button" className="btn btn-soft mt-4" onClick={() => setInfoOpen(false)}>
                  Close
                </button>
              </div>
            </div>
          ) : null}

          {smsOpen && bannerSms && bannerSms.kind === "sms" ? (
            <div className="absolute inset-0 z-40 flex flex-col bg-paper">
              <header className="flex items-center gap-2 border-b border-line bg-card px-2 py-2">
                <button
                  type="button"
                  className="inline-flex h-11 w-11 items-center justify-center"
                  onClick={() => setSmsOpen(false)}
                  aria-label="Back to chat"
                >
                  <ChevronLeft />
                </button>
                <span className="font-semibold">Messages</span>
              </header>
              <div className="px-4 py-6">
                <p className="text-xs text-muted">{bannerSms.sender}</p>
                <p className="mt-2 max-w-[90%] rounded-2xl rounded-tl-sm bg-card px-3 py-2 text-[16px] leading-relaxed shadow-sm">
                  {bannerSms.text}
                </p>
              </div>
            </div>
          ) : null}

          <div className="reply-sheet shrink-0 px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            {phase === "incoming" ? (
              <p className="px-1 py-2 text-center text-[14px] text-muted">A message is coming in. Read it closely.</p>
            ) : null}
            {phase === "choose" ? (
              <motion.div
                className="grid max-h-[46dvh] gap-2 overflow-y-auto"
                initial={reduce ? false : { y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              >
                {timeUp ? (
                  <p className="rounded-2xl bg-sun-wash px-3 py-2.5 text-[14px]" role="status">
                    <span className="font-semibold">Time is up, and that rush is the trick.</span> Take your time now. You only
                    lose the speed bonus.
                  </p>
                ) : null}
                {hint ? (
                  <div className="rounded-2xl bg-mint-2 px-3 py-2.5 text-[14px]" role="status">
                    <p className="flex items-center gap-2 font-semibold text-green">
                      <Lightbulb size={16} aria-hidden="true" />
                      Look at these before you reply
                    </p>
                    <ul className="mt-1.5 grid gap-1">
                      {(flags.length > 0 ? flags.slice(-3).map((flag) => flag.detail) : ["Who is asking, what do they want, and can you check it another way?"]).map(
                        (text) => (
                          <li key={text} className="flex gap-2">
                            <AlertTriangle size={14} className="mt-[3px] shrink-0 text-danger" aria-hidden="true" />
                            {text}
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                ) : null}
                <div className="flex items-center justify-between px-1">
                  <p className="text-[14px] font-semibold">What do you do?</p>
                  {!hint ? (
                    <button
                      type="button"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sun-wash px-3 text-[13px] font-semibold text-[#7a5600]"
                      onClick={() => setHint(true)}
                    >
                      <Lightbulb size={15} aria-hidden="true" />
                      Hint
                      <span className="game text-[12px] font-medium opacity-70">max 2 stars</span>
                    </button>
                  ) : null}
                </div>
                {ordered.map((item, index) => (
                  <button key={item.id} type="button" className="reply-choice" onClick={() => choose(item.id)}>
                    <span className="choice-key" aria-hidden="true">
                      {KEYS[index]}
                    </span>
                    <span>{item.text}</span>
                  </button>
                ))}
                <form onSubmit={onDraft}>
                  <label className="sr-only" htmlFor="reply">
                    Or type what you would reply
                  </label>
                  <input
                    id="reply"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    autoComplete="off"
                    placeholder="Or type what you would reply"
                    className="say-field"
                  />
                </form>
              </motion.div>
            ) : null}
            {phase === "debrief" && run ? (
              <Debrief scenario={scenario} run={run} safeMove={room.options.find((item) => item.correct)?.label ?? ""} nextId={nextId} />
            ) : null}
            {phase === "follow" && !playingSite ? (
              <p className="px-1 py-2 text-center text-[14px] text-muted">Watch what happens next.</p>
            ) : null}
          </div>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function Typing() {
  return (
    <p className="bubble bubble-them w-16 text-[13px] tracking-[0.3em] text-muted" aria-label="Typing">
      ...
    </p>
  );
}

function Arrive({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Message({ line }: { line: Incoming }) {
  if (line.kind === "sms") return null;
  if (line.from === "note") {
    return (
      <Arrive>
        <p className="bubble bubble-system">{line.text}</p>
      </Arrive>
    );
  }
  return (
    <Arrive>
      <p className={`bubble ${line.from === "you" ? "bubble-you" : "bubble-them"}`}>
        {line.text}
        <span className="bubble-time mt-1 flex items-center justify-end gap-1 text-[11px]">
          <span className="game">14:03</span>
          {line.from === "you" ? <CheckCheck size={12} aria-hidden="true" /> : null}
        </span>
      </p>
    </Arrive>
  );
}

function FollowView({ event }: { event: Follow }) {
  if (event.kind === "balance") {
    return <p className="bubble bubble-system">{event.label}</p>;
  }
  if (event.kind === "site") return null;
  if (event.kind === "sms") return null;
  if (event.from === "note") return <p className="bubble bubble-system">{event.text}</p>;
  return <p className={`bubble ${event.from === "you" ? "bubble-you" : "bubble-them"}`}>{event.text}</p>;
}

function SiteCard({
  url,
  title,
  body,
  onClose,
}: {
  url: string;
  title: string;
  body: string;
  onClose: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
      <p className="game flex items-center gap-1.5 bg-danger-wash px-3 py-2 text-[12px] text-miss">
        <AlertTriangle size={13} aria-hidden="true" />
        {url}
      </p>
      <div className="px-3 pt-2 pb-3">
      <p className="font-semibold">{title}</p>
      <p className="mt-2 text-[14px] text-muted">{body}</p>
      <p className="mt-2 text-sm">Do not type a real PIN.</p>
      <div className="mt-3 grid gap-2">
        <button type="button" className="btn btn-soft" onClick={onClose}>
          Enter a code, then leave
        </button>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Close the site
        </button>
      </div>
      </div>
    </div>
  );
}

function Debrief({
  scenario,
  run,
  safeMove,
  nextId,
}: {
  scenario: Scenario;
  run: { result: DrillResult; practice: boolean };
  safeMove: string;
  nextId: string | null;
}) {
  const reduce = useReducedMotion();
  const { state } = useGame();
  const correct = run.result.correct;
  const stars = starsFor(run.result);
  const points = pointsFor(run.result);
  return (
    <motion.div
      className="max-h-[66dvh] overflow-y-auto"
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      role="status"
    >
      <div className={`rounded-3xl px-4 pt-4 pb-4 text-center ${correct ? "bg-green text-white" : "bg-danger-wash"}`}>
        <span
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${correct ? "bg-white/15" : "bg-danger text-white"}`}
        >
          {correct ? <ShieldCheck size={26} aria-hidden="true" /> : <ShieldAlert size={26} aria-hidden="true" />}
        </span>
        <p className="mt-2 text-[24px] leading-tight font-bold">{correct ? "Level cleared!" : "You got caught"}</p>
        {correct ? (
          <div className="mt-2 flex justify-center gap-1.5" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                initial={reduce ? false : { scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: reduce ? 0 : 0.15 + index * 0.15, type: "spring", stiffness: 500, damping: 18 }}
              >
                <Star size={34} className={index < stars ? "fill-sun text-sun" : "text-white/30"} aria-hidden="true" />
              </motion.span>
            ))}
          </div>
        ) : null}
        <p className={`game mt-2 flex items-center justify-center gap-3 text-[15px] ${correct ? "text-mint" : "text-miss"}`}>
          {run.practice ? (
            "Practice run, your first answer stays on your score"
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <Zap size={15} className="fill-sun text-sun" aria-hidden="true" />+{points} XP
              </span>
              {!correct ? (
                <span className="inline-flex items-center gap-1">
                  <HeartCrack size={15} aria-hidden="true" />
                  −1 heart, {state.hearts} left
                </span>
              ) : null}
            </>
          )}
        </p>
      </div>
      <div className="grid gap-4 px-1 pt-4 pb-1">
        {!correct && safeMove ? (
          <div className="rounded-2xl bg-safe-wash px-3 py-2.5">
            <p className="text-sm font-semibold text-safe">The safe move</p>
            <p className="mt-0.5 text-[15px] font-medium">{safeMove}</p>
          </div>
        ) : null}
        <p className="text-[16px] leading-relaxed">{scenario.lesson}</p>
        <div>
          <p className="text-sm font-semibold text-muted">Warning signs in this one</p>
          <ul className="mt-2 grid gap-2">
            {scenario.redFlags.slice(0, 3).map((flag) => (
              <li key={flag} className="flex items-start gap-2 text-[15px]">
                <AlertTriangle size={15} className="mt-[3px] shrink-0 text-danger" aria-hidden="true" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-2 pt-1">
          {nextId ? (
            <Link href={`/drills/${nextId}`} className="btn btn-play">
              Next level
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <Link href="/score" className="btn btn-play">
              <Trophy size={18} aria-hidden="true" />
              See your trophies
            </Link>
          )}
          <Link href="/" className="btn-ghost justify-center">
            Back to the levels
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
