import { Hash, MessageCircle, MessageSquareText, Phone, Smartphone, UserRound, type LucideIcon } from "lucide-react";
import type { Channel } from "@/lib/levels";

const STYLE: Record<Channel, { icon: LucideIcon; bg: string; fg: string }> = {
  whatsapp: { icon: MessageCircle, bg: "#1f9d55", fg: "#ffffff" },
  sms: { icon: MessageSquareText, bg: "#2f6fdd", fg: "#ffffff" },
  call: { icon: Phone, bg: "#6d5bd0", fg: "#ffffff" },
  ussd: { icon: Hash, bg: "#2a3638", fg: "#ffffff" },
  prompt: { icon: Smartphone, bg: "#f5b301", fg: "#2b1d00" },
  inperson: { icon: UserRound, bg: "#d9822b", fg: "#ffffff" },
};

/** A small coloured tile that says how the scam reaches you. */
export function ChannelIcon({ channel, size = 28, className = "" }: { channel: Channel; size?: number; className?: string }) {
  const { icon: Icon, bg, fg } = STYLE[channel];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[30%] ${className}`}
      style={{ width: size, height: size, background: bg, color: fg }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.55)} strokeWidth={2.2} />
    </span>
  );
}
