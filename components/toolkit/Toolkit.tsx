"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Check, Copy, ExternalLink, Heart, Mail, MessageCircle, Phone, Share2, ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { HighlightedBody } from "@/components/HighlightedText";
import { CHECKLIST } from "@/lib/checklist";
import { scanFlags } from "@/lib/flags";
import { SOURCE_GROUPS } from "@/lib/sources";
import { MAX_HEARTS } from "@/lib/game";
import { recordRefill, useMounted } from "@/lib/storage";
import { useGame } from "@/lib/useGame";

const TABS = [
  { id: "check", label: "Check a message" },
  { id: "checklist", label: "Six rules" },
  { id: "report", label: "Who to call" },
  { id: "sources", label: "Sources" },
];

const EXAMPLES = [
  {
    label: "Wrong transfer",
    text: "Hello, I sent GHS 450 to you by mistake. Please send it back to 0551114488 now. My child is in the hospital. Don't call, I am in a meeting.",
  },
  {
    label: "Fake care",
    text: "This is PulsePay customer care. Your wallet will be blocked tonight. Read me the 6-digit code we just sent so we can verify you.",
  },
  {
    label: "Prize",
    text: "Congratulations! You won GHS 5,000 in our promo. Pay the small fee of GHS 50 to release your prize: pulsepay-promo.online/claim",
  },
];

const LINES = [
  { label: "Cyber Security Authority", value: "292", note: "Call or text", href: "tel:292", icon: Phone },
  { label: "CSA on WhatsApp", value: "0501603111", note: "Send screenshots", href: "https://wa.me/233501603111", icon: MessageCircle },
  { label: "CSA by email", value: "report@csa.gov.gh", note: "For longer reports", href: "mailto:report@csa.gov.gh", icon: Mail },
  { label: "Police Cyber Crime Unit", value: "18555", note: "Cyber crime hotline", href: "tel:18555", icon: Phone },
  { label: "Police emergency", value: "191", note: "If you're in danger", href: "tel:191", icon: Phone },
];

const SHARE_TEXT =
  "Scam alert 🚨 Never share your MoMo PIN or any code, not even with 'customer care'. If someone says they sent money by mistake, check your balance in the MoMo menu first. Report scams to 292 (CSA) or 18555 (Police). Practise spotting scams for free on CloScam.";

export function Toolkit() {
  const [active, setActive] = useState("check");

  useEffect(() => {
    const nodes = TABS.map((tab) => document.getElementById(tab.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <PageShell>
      <p className="sticker mt-2">Check</p>
      <h1 className="mt-3 text-[32px] leading-tight font-bold">Not sure about a message?</h1>
      <p className="mt-2 text-[17px] text-muted">Paste it here and we’ll show you the warning signs. Plus 6 rules to remember, and who to call.</p>
      <nav className="tab-bar -mx-4 mt-3 px-4" aria-label="Toolkit sections">
        {TABS.map((tab) => (
          <a key={tab.id} href={`#${tab.id}`} className={`tab-link ${active === tab.id ? "is-on" : ""}`}>
            {tab.label}
          </a>
        ))}
      </nav>
      <MessageCheck />
      <Checklist />
      <ReportLines />
      <Sources />
      <p className="pt-8 text-sm text-muted">
        Training only. CloScam is not a bank, a network or an authority.{" "}
        <Link href="/credits" className="font-medium text-green underline">
          Credits
        </Link>
      </p>
    </PageShell>
  );
}

function MessageCheck() {
  const reduce = useReducedMotion();
  const [text, setText] = useState("");
  const report = useMemo(() => scanFlags(text), [text]);
  const count = report.labels.length;
  const empty = text.trim().length === 0;
  const level = empty ? "idle" : count === 0 ? "none" : count === 1 ? "some" : "many";

  return (
    <section id="check" className="lift mt-4 scroll-mt-32 px-4 py-5">
      <h2 className="text-xl font-bold">Check a message</h2>
      <p className="mt-1 text-sm text-muted">
        Warning signs light up as you type. Nothing leaves your phone.
      </p>
      <label htmlFor="paste" className="sr-only">
        Message to check
      </label>
      <textarea
        id="paste"
        className="mt-3 min-h-36 w-full rounded-2xl border-[1.5px] border-line bg-paper px-4 py-3 text-[16px] focus:border-green focus:bg-card focus:outline-none"
        placeholder="Paste the message here"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-muted">Or try one of these:</span>
        {EXAMPLES.map((example) => (
          <button key={example.label} type="button" className="inline-flex min-h-9 items-center rounded-full bg-mint-2 px-3 text-xs font-semibold text-green" onClick={() => setText(example.text)}>
            {example.label}
          </button>
        ))}
        {!empty ? (
          <button type="button" className="ml-auto min-h-9 px-2 text-xs font-semibold text-muted underline" onClick={() => setText("")}>
            Clear
          </button>
        ) : null}
      </div>

      {level !== "idle" ? (
        <motion.div
          key={level}
          className="mt-4 rounded-2xl border border-line px-4 py-4"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          aria-live="polite"
        >
          <Verdict level={level} count={count} />
          <div className="mt-3 rounded-xl bg-paper px-3 py-3 text-[15px]">
            <HighlightedBody text={text} report={report} />
          </div>
          {count > 0 ? (
            <ul className="mt-3 grid gap-2">
              {report.labels.map((label) => (
                <li key={label.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-[7px] h-2 w-2 shrink-0 rounded-full bg-danger" aria-hidden="true" />
                  <span>
                    <span className="font-semibold capitalize">{label.label}.</span> {label.detail}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-3 text-xs text-muted">
            This looks for common tricks only. When in doubt, do not pay, do not share a code, and call the official line yourself.
          </p>
        </motion.div>
      ) : null}
    </section>
  );
}

function Verdict({ level, count }: { level: "none" | "some" | "many"; count: number }) {
  if (level === "none") {
    return (
      <p className="flex items-center gap-2 font-semibold">
        <ShieldQuestion size={20} className="text-muted" aria-hidden="true" />
        No warning signs found. But that doesn’t mean it’s safe, so still be careful.
      </p>
    );
  }
  if (level === "some") {
    return (
      <p className="flex items-center gap-2 font-semibold text-[#8a5a00]">
        <ShieldAlert size={20} aria-hidden="true" />
        1 warning sign. Slow down and check before you do anything.
      </p>
    );
  }
  return (
    <p className="flex items-center gap-2 font-semibold text-danger">
      <ShieldAlert size={20} aria-hidden="true" />
      {count} warning signs. This looks like a scam. Don’t reply or send anything.
    </p>
  );
}

function Checklist() {
  return (
    <section id="checklist" className="lift mt-5 scroll-mt-32 px-4 py-5">
      <h2 className="text-xl font-bold">6 rules that stop most scams</h2>
      <ol className="mt-3 grid gap-1">
        {CHECKLIST.map((item, index) => (
          <li key={item.title} className="flex gap-3 border-b border-line py-3 last:border-0">
            <span className="path-node is-safe h-8 w-8 text-sm" aria-hidden="true">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{item.title}</span>
              <span className="mt-1 block text-sm text-muted">{item.detail}</span>
              <a
                href={item.sourceUrl}
                className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {item.sourceName}
                <ExternalLink size={13} aria-hidden="true" />
              </a>
            </span>
          </li>
        ))}
      </ol>
      <Refill />
    </section>
  );
}

function Refill() {
  const mounted = useMounted();
  const { state } = useGame();
  const [done, setDone] = useState(false);
  const hearts = mounted ? state.hearts : MAX_HEARTS;
  const full = hearts >= MAX_HEARTS;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-danger-wash px-4 py-3">
      <span className="flex items-center gap-1" aria-label={`${hearts} of ${MAX_HEARTS} hearts`}>
        {Array.from({ length: MAX_HEARTS }, (_, index) => (
          <Heart key={index} size={20} className={index < hearts ? "fill-heart text-heart" : "text-[#e3b5bf]"} aria-hidden="true" />
        ))}
      </span>
      <p className="min-w-0 flex-1 text-sm">
        {done ? "Hearts are back. Go and play!" : full ? "Your hearts are full." : "Done reading all 6? Get your hearts back."}
      </p>
      {done ? (
        <Link href="/" className="btn btn-primary px-5" style={{ width: "auto", minHeight: 46 }}>
          Play
        </Link>
      ) : !full ? (
        <button
          type="button"
          className="btn btn-primary px-5" style={{ width: "auto", minHeight: 46 }}
          onClick={() => {
            recordRefill();
            setDone(true);
          }}
        >
          <Heart size={18} className="fill-current" aria-hidden="true" />
          Refill
        </button>
      ) : null}
    </div>
  );
}

function ReportLines() {
  const [shared, setShared] = useState<"" | "shared" | "copied">("");

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ text: SHARE_TEXT });
        setShared("shared");
        return;
      }
      await navigator.clipboard.writeText(SHARE_TEXT);
      setShared("copied");
    } catch {
      /* The person closed the share sheet. */
    }
  }

  return (
    <section id="report" className="lift mt-5 scroll-mt-32 px-4 py-5">
      <h2 className="text-xl font-bold">Report a scam in Ghana</h2>
      <p className="mt-1 text-sm text-muted">
        Lost money? Call your mobile money provider from its official number first, then report it.
      </p>
      <ul className="mt-3 grid gap-2">
        {LINES.map((line) => (
          <li key={line.value}>
            <a href={line.href} className="line-card" target={line.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
              <span>
                <span className="block font-semibold">{line.label}</span>
                <span className="block text-sm text-muted">{line.note}</span>
              </span>
              <span className="game flex items-center gap-2 text-[15px] font-semibold text-green">
                {line.value}
                <line.icon size={16} aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-soft mt-4" onClick={share}>
        {shared ? <Check size={18} aria-hidden="true" /> : navigatorCanShare() ? <Share2 size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {shared === "copied" ? "Copied! Paste it in your family WhatsApp group." : shared === "shared" ? "Shared. Thank you!" : "Share these tips with family"}
      </button>
    </section>
  );
}

function navigatorCanShare(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

function Sources() {
  return (
    <section id="sources" className="lift mt-5 scroll-mt-32 px-4 py-5">
      <h2 className="text-xl font-bold">Sources</h2>
      <p className="mt-1 text-sm text-muted">
        CloScam is a training tool. It is not linked to or approved by any mobile money operator, bank, the Bank of Ghana, the
        Cyber Security Authority or the Ghana Police Service. Company names in the levels, like PulsePay, are made up.
      </p>
      <div className="mt-4 grid gap-6">
        {SOURCE_GROUPS.filter((group) => group.title !== "Report lines").map((group) => (
          <div key={group.title}>
            <h3 className="font-semibold">{group.title}</h3>
            <ul className="mt-2 grid gap-2">
              {group.items.map((item) => (
                <li key={item.name} className="rounded-2xl bg-paper px-4 py-3">
                  {item.url ? (
                    <a href={item.url} className="inline-flex items-start gap-1 font-semibold text-green underline" target="_blank" rel="noopener noreferrer">
                      {item.name}
                      <ExternalLink size={13} className="mt-1 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="font-semibold">{item.name}</p>
                  )}
                  {item.note ? <p className="mt-1 text-sm text-muted">{item.note}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted">
        <ShieldCheck size={16} className="text-safe" aria-hidden="true" />
        Your game progress is saved only in this browser.
      </p>
    </section>
  );
}
