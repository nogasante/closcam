"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Phone, PhoneOff, Timer, Volume2 } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import {
  displayUtterance,
  judgeUtterance,
  scriptedLine,
  type Persona,
  type Turn,
} from "@/lib/call/engine";
import { blip, startRing, stopRing } from "@/lib/live/sound";
import { recordCall } from "@/lib/storage";
import { CloseLevel, ConsoleFrame, type FlagEntry } from "@/components/console/ConsoleFrame";

const OTP = "【WhatsApp】你的验证码是 382-194，请勿告诉他人。";

const PERSONAS: { id: Persona; label: string }[] = [
  { id: "security", label: "PulseLink security" },
  { id: "prize", label: "Prize desk" },
  { id: "care", label: "PulsePay Care" },
];

export function CallRoom() {
  const reduce = useReducedMotion();
  const [persona, setPersona] = useState<Persona>("security");
  const [ringing, setRinging] = useState(false);
  const [active, setActive] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [source, setSource] = useState<"script" | "model" | null>(null);
  const [ended, setEnded] = useState<"win" | "loss" | null>(null);
  const [listening, setListening] = useState(false);
  const [seconds, setSeconds] = useState(45);
  const [waiting, setWaiting] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [pad, setPad] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!ringing) {
      stopRing();
      return;
    }
    startRing();
    return () => stopRing();
  }, [ringing]);

  useEffect(() => {
    if (!active || ended || reduce) return;
    const timer = window.setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
      setCallSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, ended, reduce]);

  const flags: FlagEntry[] = [];
  if (persona === "security" && active) {
    flags.push({
      label: "Strange language",
      detail: "A code text came in a language you can't read.",
    });
  }
  if (turns.some((turn) => turn.role === "scammer" && /pin|code|fee/i.test(turn.text))) {
    flags.push({
      label: "Asks for a PIN or code",
      detail: "The caller wants a code, a PIN, or a fee.",
    });
  }

  async function reply(raw: string) {
    const shown = displayUtterance(raw);
    const verdict = judgeUtterance(raw);
    const history = [...turns, { role: "user" as const, text: shown }];
    setTurns(history);
    setDraft("");
    setWaiting(true);
    if (verdict === "win") {
      setWaiting(false);
      recordCall(true);
      setEnded("win");
      return;
    }
    if (verdict === "loss") {
      setWaiting(false);
      recordCall(false);
      setEnded("loss");
      return;
    }
    let line = scriptedLine(persona, history);
    let from: "script" | "model" = "script";
    try {
      const response = await fetch("/api/call", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          persona,
          history: history.map((turn) => ({ role: turn.role, text: turn.text })),
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as { line?: string; source?: "script" | "model" };
        if (data.line) line = data.line;
        if (data.source === "model") from = "model";
      }
    } catch {
      from = "script";
    }
    setSource(from);
    setWaiting(false);
    blip();
    setTurns((current) => [...current, { role: "scammer", text: line }]);
    speak(line, reduce);
  }

  function speak(line: string, quiet: boolean | null) {
    if (quiet || !window.speechSynthesis || window.localStorage.getItem("closcam-sound") === "off") {
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function listen() {
    const Speech = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Speech) return;
    const recognition = new Speech();
    recognition.lang = "en-GH";
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript ?? "";
      setListening(false);
      if (text) void reply(text);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  const callerLabel = PERSONAS.find((item) => item.id === persona)?.label ?? "Caller";

  function answer() {
    stopRing();
    setRinging(false);
    setActive(true);
    setCallSeconds(0);
    const opening = scriptedLine(persona, []);
    setTurns([{ role: "scammer", text: opening }]);
    setSource("script");
    speak(opening, reduce);
  }

  function hangUp() {
    stopRing();
    window.speechSynthesis?.cancel();
    recordCall(true);
    setEnded("win");
    setRinging(false);
    setActive(false);
  }

  return (
    <ConsoleFrame
      kicker="Bonus level"
      title="The fake security call"
      brief="Someone calls saying they're from PulseLink security. They say they sent you a code to protect your account. The code really opens your WhatsApp on their phone."
      objective="Hang up, or say no. Never read a code to a caller."
      flags={flags}
      progress={source ? `Caller line: ${source === "model" ? "model" : "scripted fallback"}.` : "Scripted fallback is always available."}
    >
      <div className="mb-3 hidden flex-wrap gap-2 lg:flex">
        {PERSONAS.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={active || ringing}
            className={`tab-link ${persona === item.id ? "is-on" : ""}`}
            onClick={() => setPersona(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="device flex h-[calc(100dvh-30px)] flex-col lg:h-[min(780px,calc(100dvh-130px))]">
        <div className="device-screen dark-scope relative bg-[#0c1a1c]">
          <div className="flex items-center gap-1 px-2 pt-2">
            <span className="text-[#a9bfbc]">
              <CloseLevel />
            </span>
            <div className="min-w-0 flex-1 px-1">
              <p className="game text-[11px] tracking-[0.12em] text-[#a9bfbc] uppercase">Bonus level</p>
              <p className="truncate text-[15px] leading-tight font-semibold">The security call</p>
            </div>
            <span className="pill bg-[#18292b] shadow-none" aria-label={`${seconds} seconds before they push for the code`}>
              <Timer size={16} aria-hidden="true" />
              {seconds}s
            </span>
          </div>
          {!ringing && !active && !ended ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
              <Initials label={callerLabel} />
              <p className="max-w-xs text-[#a9bfbc]">
                A caller says they are from security and need a code you just got. Answer, and keep the code to yourself.
              </p>
              <button type="button" className="btn btn-play max-w-xs" onClick={() => setRinging(true)}>
                <Phone size={18} aria-hidden="true" />
                Start the call
              </button>
            </div>
          ) : null}
          {ringing ? <IncomingCall label={callerLabel} onAnswer={answer} onDecline={hangUp} /> : null}
          {active || ended ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="px-4 pt-4 text-center">
                <Initials label={callerLabel} />
                <p className="mt-3 text-lg font-bold">{callerLabel}</p>
                <p className="game mt-1 text-2xl">{clock(callSeconds)}</p>
                <Wave on={waiting || speaking} />
              </div>
              <div className="mt-3 flex-1 space-y-2 overflow-y-auto px-3">
                {persona === "security" ? (
                  <p className="rounded-2xl bg-white px-3 py-2 text-sm text-[#12302f]">{OTP}</p>
                ) : null}
                {turns.map((turn, index) => (
                  <p key={`${turn.role}-${index}`} className="text-sm leading-snug text-white/90">
                    <span className="font-bold">{turn.role === "user" ? "You" : "Caller"}: </span>
                    {turn.text}
                  </p>
                ))}
                {waiting ? <p className="text-sm text-muted">They are talking.</p> : null}
                {ended ? (
                  <div className="pt-2">
                    <p className="text-sm font-bold">{ended === "win" ? "You kept the code." : "That code opened the account."}</p>
                    {persona === "security" ? (
                      <p className="mt-2 text-sm text-muted">
                        The text is Chinese because registration started on a phone set to Chinese. In English it says not to share 382-194.
                      </p>
                    ) : null}
                    <div className="mt-3 rounded-2xl border-2 border-sun bg-sun-wash px-4 py-3">
                      <p className="text-[14px] font-semibold text-[#7a5600]">Lesson learned</p>
                      <p className="mt-0.5 text-[17px] leading-snug font-bold">
                        Never read a code to a caller. Real staff never ask for one, so just hang up.
                      </p>
                    </div>
                    <div className="mt-3 grid gap-2">
                      <Link href="/" className="btn btn-play">
                        Back to all levels
                      </Link>
                      <button type="button" className="btn btn-soft" onClick={() => window.location.reload()}>
                        Try the call again
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
              {pad && !ended ? (
                <div className="grid grid-cols-3 gap-2 px-6 py-2 text-center text-lg">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => (
                    <button key={key} type="button" className="hw-key min-h-11" onClick={() => setDraft((value) => value + key)}>
                      {key}
                    </button>
                  ))}
                </div>
              ) : null}
              {active && !ended ? (
                <form
                  className="grid gap-2 px-3 pb-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (draft.trim()) void reply(draft);
                  }}
                >
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    autoComplete="off"
                    placeholder="Type what you'd say"
                    className="say-field"
                    aria-label="What you would say"
                  />
                  <div className="flex items-center justify-between px-2 pb-3">
                    <Round icon={muted ? <MicOff size={18} /> : <Mic size={18} />} label={muted ? "Muted" : "Mute"} onClick={() => setMuted((value) => !value)} />
                    <Round icon={<span className="text-sm font-bold">123</span>} label={pad ? "Hide pad" : "Keypad"} onClick={() => setPad((value) => !value)} />
                    <Round icon={<Volume2 size={18} />} label={speaker ? "Speaker on" : "Speaker off"} onClick={() => setSpeaker((value) => !value)} />
                    <button type="button" className="hw-round flex h-14 w-14 items-center justify-center rounded-full bg-[#e0475b] text-white" onClick={hangUp} aria-label="Hang up">
                      <PhoneOff size={22} />
                    </button>
                  </div>
                  <button type="submit" className="btn btn-soft">
                    {listening ? "Listening" : "Send reply"}
                  </button>
                  <button type="button" className="min-h-11 text-sm text-[#a9bfbc]" onClick={listen}>
                    Speak instead
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </ConsoleFrame>
  );
}

function clock(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function Initials({ label }: { label: string }) {
  return (
    <span className="relative mx-auto flex h-24 w-24 items-center justify-center">
      <span className="ring-pulse absolute inset-0 rounded-full bg-white/20" />
      <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#0f5257] text-2xl font-bold text-white">
        {label.slice(0, 1)}
      </span>
    </span>
  );
}

function Wave({ on }: { on: boolean }) {
  return (
    <span className={`wave mx-auto mt-3 ${on ? "wave-on" : ""}`} aria-hidden="true">
      {Array.from({ length: 7 }, (_, index) => (
        <span key={index} style={{ animationDelay: `${index * 0.08}s` }} />
      ))}
    </span>
  );
}

function IncomingCall({
  label,
  onAnswer,
  onDecline,
}: {
  label: string;
  onAnswer: () => void;
  onDecline: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const moved = useRef(0);
  const [x, setX] = useState(0);

  function point(event: React.PointerEvent) {
    const rect = track.current?.getBoundingClientRect();
    if (!rect) return 0;
    return Math.max(0, Math.min(rect.width - 64, event.clientX - rect.left - 8));
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-6 py-10">
      <div className="text-center">
        <Initials label={label} />
        <p className="mt-6 text-2xl font-bold">{label}</p>
        <p className="game mt-1 text-sm text-muted">+233 24 550 0193</p>
        <p className="mt-2 text-sm text-muted">Incoming call</p>
      </div>
      <div className="w-full max-w-xs">
        <div ref={track} className="slide-track">
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
            Slide to answer
          </span>
          <button
            type="button"
            className="hw-round absolute top-1 left-1 flex h-14 w-14 items-center justify-center rounded-full bg-[#1c9a5f] text-white"
            style={{ transform: `translateX(${x}px)` }}
            aria-label="Answer"
            onPointerDown={(event) => {
              moved.current = 0;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const next = point(event);
              moved.current = Math.max(moved.current, next);
              setX(next);
            }}
            onPointerUp={() => {
              const width = track.current?.clientWidth ?? 240;
              if (moved.current < 12 || moved.current > width * 0.55) onAnswer();
              else setX(0);
            }}
          >
            <Phone size={24} />
          </button>
        </div>
        <button type="button" className="mt-4 min-h-11 w-full text-sm text-muted" onClick={onDecline}>
          Decline
        </button>
      </div>
    </div>
  );
}

function Round({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="hw-key flex h-12 w-12 items-center justify-center rounded-full" onClick={onClick} aria-label={label}>
      {icon}
    </button>
  );
}
