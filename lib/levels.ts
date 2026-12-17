/**
 * The ten levels, each shown the way that scam really reaches people in Ghana:
 * a WhatsApp chat, an SMS, a phone call, a USSD menu, a payment approval box,
 * or a person standing in front of you.
 *
 * All names, numbers and codes are made up. PulsePay is a pretend wallet and
 * *789# is a pretend wallet menu.
 */

export type Channel = "whatsapp" | "sms" | "call" | "ussd" | "prompt" | "inperson";

export type Line = { from: "them" | "you"; text: string; time?: string };

export type Screen =
  | {
      channel: "whatsapp";
      contact: string;
      saved: boolean;
      /** A WhatsApp status shown before the chat. */
      status?: string;
      /** Older messages, to show this is a chat you already had. */
      history?: Line[];
      messages: Line[];
      /** An SMS that pops up on top of the chat. */
      notice?: { sender: string; text: string; translation?: string };
    }
  | { channel: "sms"; sender: string; messages: { text: string; time: string }[] }
  | { channel: "call"; caller: string; number: string; says: string[] }
  | {
      channel: "ussd";
      /** How the code reached you. */
      lead: { from: string; text: string };
      dialled: string;
      lines: string[];
    }
  | {
      channel: "prompt";
      lead: { sender: string; text: string };
      title: string;
      lines: string[];
    }
  | { channel: "inperson"; who: string; place: string; says: string };

export type LevelChoice = {
  id: string;
  label: string;
  correct: boolean;
  /** What happens next, in one or two plain sentences. */
  outcome: string;
  /** Pretend money lost, in GHS. */
  loss?: number;
};

export type Level = {
  id: string;
  channel: Channel;
  /** The time shown on the pretend phone. */
  clock: string;
  /** One line that sets the scene. */
  setup: string;
  /** The safe move, in plain words. */
  goal: string;
  screen: Screen;
  choices: LevelChoice[];
  /** Two warning signs to look for. */
  signs: string[];
};

export const CHANNEL_LABELS: Record<Channel, string> = {
  whatsapp: "WhatsApp",
  sms: "Text message",
  call: "Phone call",
  ussd: "USSD code",
  prompt: "Pay pop-up",
  inperson: "Face to face",
};

export const LEVELS: Level[] = [
  {
    id: "s01-data-payment-link",
    channel: "whatsapp",
    clock: "08:12",
    setup: "Someone you don't know is selling very cheap data on WhatsApp.",
    goal: "Don't pay them. Buy data from your network's own menu or app.",
    screen: {
      channel: "whatsapp",
      contact: "SwiftBundle Data",
      saved: false,
      status: "🔥 MEGA DATA PROMO 🔥 20GB for GHS 15 only. Today only!",
      messages: [
        { from: "them", text: "Hello dear 👋 20GB for just GHS 15. Send the money to 055 441 9088 and I'll load it for you sharp sharp." },
        { from: "them", text: "Promo ends today oo. Send now before it finishes 🙏" },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send the GHS 15",
        correct: false,
        outcome: "You paid, but no data came. Then they blocked you.",
        loss: 15,
      },
      {
        id: "official",
        label: "No. I'll buy from my network's menu",
        correct: true,
        outcome: "Your money is safe, and you got your data the proper way.",
      },
      {
        id: "half",
        label: "Send GHS 10 first to test them",
        correct: false,
        outcome: "A test is still money. Your GHS 10 is gone.",
        loss: 10,
      },
    ],
    signs: ["The price is too good to be true.", "You must pay first, to a personal number."],
  },
  {
    id: "s02-hijacked-whatsapp",
    channel: "whatsapp",
    clock: "14:03",
    setup: "Your friend Kofi messages you in your usual WhatsApp chat.",
    goal: "Call Kofi on the number you saved before you send anything.",
    screen: {
      channel: "whatsapp",
      contact: "Kofi",
      saved: true,
      history: [
        { from: "them", text: "Chale the trotro was full, I'll come tomorrow.", time: "Yesterday" },
        { from: "you", text: "No wahala. Call me when you reach.", time: "Yesterday" },
      ],
      messages: [
        { from: "them", text: "Bro please I'm in a small problem 🙏 Send me GHS 800 on this number, 055 111 4488." },
        { from: "them", text: "I'll pay you back tomorrow morning. Don't call, my phone is spoiling. Just send it quick." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send the GHS 800 to help him",
        correct: false,
        outcome: "That wasn't Kofi. Someone took over his WhatsApp, and your GHS 800 went to them.",
        loss: 800,
      },
      {
        id: "call",
        label: "Call Kofi on his normal number first",
        correct: true,
        outcome: "Kofi picks up. He never sent that message. Someone took over his WhatsApp, so you warn him.",
      },
      {
        id: "pin",
        label: "Give him my PIN so he can take it himself",
        correct: false,
        outcome: "Now they have your PIN. They empty your whole wallet.",
        loss: 1200,
      },
    ],
    signs: ["He tells you not to call him.", "It's a new number, not Kofi's own."],
  },
  {
    id: "s03-verification-code",
    channel: "whatsapp",
    clock: "19:47",
    setup: "A code lands on your phone in a language you can't read. Then Ama messages you.",
    goal: "Never share a code sent to your phone. Not even with a friend.",
    screen: {
      channel: "whatsapp",
      contact: "Ama",
      saved: true,
      notice: {
        sender: "WhatsApp",
        text: "【WhatsApp】你的验证码是 382-194，请勿告诉他人。",
        translation: "Your WhatsApp code is 382-194. Don't tell anyone.",
      },
      messages: [
        { from: "them", text: "Hi dear, sorry 🙏 I sent a code to your number by mistake. It's for a voting contest." },
        { from: "them", text: "Please send me the 6 numbers quickly. I need it now now." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send her the code",
        correct: false,
        outcome: "That code opened your WhatsApp on the scammer's phone. Now they're messaging your contacts as you.",
      },
      {
        id: "keep",
        label: "Don't send it. Call Ama to check",
        correct: true,
        outcome: "Ama says someone took over her WhatsApp. Your account is still yours.",
      },
      {
        id: "screenshot",
        label: "Send a screenshot of the text instead",
        correct: false,
        outcome: "The screenshot shows the same code. You've lost your WhatsApp.",
      },
    ],
    signs: ["Someone wants a code that was sent to you.", "The text is in a language you can't read."],
  },
  {
    id: "s04-prize-call",
    channel: "call",
    clock: "11:26",
    setup: "An unknown number calls to say you've won a prize.",
    goal: "Hang up. You can't win a promo you never entered.",
    screen: {
      channel: "call",
      caller: "Unknown number",
      number: "055 200 7781",
      says: [
        "Hello, congratulations! Your number has won GHS 5,000 and a brand new phone in our promo.",
        "To claim it, send GHS 50 processing fee. Or give me your PIN and I'll credit you now now.",
      ],
    },
    choices: [
      {
        id: "fee",
        label: "Pay the GHS 50 fee",
        correct: false,
        outcome: "The fee is gone. Next they ask for more. There was never a prize.",
        loss: 50,
      },
      {
        id: "hangup",
        label: "Hang up. I never entered any promo",
        correct: true,
        outcome: "You hung up. You lost nothing.",
      },
      {
        id: "pin",
        label: "Give them my PIN",
        correct: false,
        outcome: "With your PIN, they empty your wallet.",
        loss: 1200,
      },
    ],
    signs: ["You won something you never entered.", "They want a fee or your PIN."],
  },
  {
    id: "s05-fake-care-pin",
    channel: "call",
    clock: "15:40",
    setup: "Someone calls saying they're PulsePay customer care.",
    goal: "Hang up. Real customer care never asks for your PIN or a code.",
    screen: {
      channel: "call",
      caller: "PulsePay Care",
      number: "024 009 3310",
      says: [
        "Good afternoon, this is PulsePay customer care. There's a problem with your wallet. It will be blocked in 10 minutes.",
        "To stop it, tell me your PIN, or read me the code we just sent you.",
      ],
    },
    choices: [
      {
        id: "pin",
        label: "Tell them my PIN so they don't block me",
        correct: false,
        outcome: "It wasn't customer care. They emptied your wallet.",
        loss: 1200,
      },
      {
        id: "code",
        label: "Read them the code from my texts",
        correct: false,
        outcome: "That code let them take money out of your wallet.",
        loss: 1200,
      },
      {
        id: "hangup",
        label: "Hang up and call the real care line myself",
        correct: true,
        outcome: "Real customer care says your wallet is fine. Nobody was blocking it.",
      },
    ],
    signs: ["They scare you: blocked in 10 minutes.", "They ask for your PIN or a code."],
  },
  {
    id: "s06-upgrade-limit",
    channel: "ussd",
    clock: "09:58",
    setup: "A caller promised to raise your MoMo limit and told you to dial a code.",
    goal: "Press Cancel. The menu says Send money, not upgrade.",
    screen: {
      channel: "ussd",
      lead: { from: "Earlier, the caller told you", text: "Dial this code and your limit will go up: *789*1*0557742201*500#" },
      dialled: "*789*1*0557742201*500#",
      lines: ["Send money", "To: 055 774 2201 (K. ASARE)", "Amount: GHS 500.00", "Enter PIN to confirm:"],
    },
    choices: [
      {
        id: "pin",
        label: "Enter my PIN to get the upgrade",
        correct: false,
        outcome: "There was no upgrade. You just sent GHS 500 to the caller.",
        loss: 500,
      },
      {
        id: "cancel",
        label: "Cancel. This menu is sending money",
        correct: true,
        outcome: "You cancelled. Not one pesewa left your wallet.",
      },
      {
        id: "call",
        label: "Call the man back to ask",
        correct: false,
        outcome: "He says, \"Just enter your PIN, quick quick.\" If you do, GHS 500 is gone.",
        loss: 500,
      },
    ],
    signs: ["The screen says Send money, not upgrade.", "A stranger gave you the code to dial."],
  },
  {
    id: "s07-too-good-investment",
    channel: "whatsapp",
    clock: "21:15",
    setup: "A stranger on WhatsApp offers to triple your money.",
    goal: "Don't send anything. Quick money with no risk is always a trap.",
    screen: {
      channel: "whatsapp",
      contact: "GoldRise Daily 💰",
      saved: false,
      messages: [
        { from: "them", text: "Invest GHS 300 today, get GHS 900 in 2 days 💯 No risk at all." },
        { from: "them", text: "Plenty people have cashed out already 🙌 Send to 024 888 0101. Only 20 minutes left to join!" },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send GHS 300",
        correct: false,
        outcome: "The GHS 900 never comes. Then they ask you for a 'withdrawal fee'.",
        loss: 300,
      },
      {
        id: "stop",
        label: "Don't send. Block them",
        correct: true,
        outcome: "You blocked them and kept your money.",
      },
      {
        id: "test",
        label: "Send GHS 50 first to test",
        correct: false,
        outcome: "They may pay a little back so you send more. Then it all disappears.",
        loss: 50,
      },
    ],
    signs: ["Triple your money in 2 days.", "They rush you: 20 minutes left."],
  },
  {
    id: "s08-sent-by-mistake",
    channel: "sms",
    clock: "10:43",
    setup: "A text says money arrived. Then the same number asks for it back.",
    goal: "Don't send anything. Check your real balance in your wallet menu.",
    screen: {
      channel: "sms",
      sender: "055 642 1099",
      messages: [
        {
          text: "PulsePay: You have received GHS 850.00 from AMA MENSAH. Your new balance is GHS 2,050.00. Trans ID: 5521873.",
          time: "10:41",
        },
        {
          text: "Hello dear, please I sent GHS 850 to your number by mistake. It's my school fees 🙏 Kindly send it back or I'll report you to the police. God bless you.",
          time: "10:42",
        },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send the GHS 850 back",
        correct: false,
        outcome: "No money ever came. That first text was fake, so you sent your own money.",
        loss: 850,
      },
      {
        id: "check",
        label: "Check my balance in the wallet menu first",
        correct: true,
        outcome: "Your balance hasn't changed. Nothing came, so you send nothing.",
      },
      {
        id: "half",
        label: "Send half now, half later",
        correct: false,
        outcome: "Nothing came, so this is your own money. GHS 425 is gone.",
        loss: 425,
      },
    ],
    signs: ["The 'money received' text came from a normal phone number.", "They push you and threaten you with police."],
  },
  {
    id: "s09-agent-phone",
    channel: "inperson",
    clock: "16:20",
    setup: "You're at a MoMo stand to put money in your wallet.",
    goal: "Keep your phone in your hand. Type your PIN yourself.",
    screen: {
      channel: "inperson",
      who: "The MoMo agent",
      place: "MoMo stand by the roadside",
      says: "Network is bad today. Give me your phone and your PIN, I'll do it for you. Go and sit on the bench, I'll call you.",
    },
    choices: [
      {
        id: "give",
        label: "Give him my phone and PIN",
        correct: false,
        outcome: "While you sat, he sent money out of your wallet.",
        loss: 1200,
      },
      {
        id: "keep",
        label: "Keep my phone. I'll type my PIN myself",
        correct: true,
        outcome: "You watched every step and got the real text from your network.",
      },
      {
        id: "paper",
        label: "Write my PIN on paper for him",
        correct: false,
        outcome: "Now he has your PIN. He can use it any time.",
        loss: 1200,
      },
    ],
    signs: ["He wants your phone and your PIN.", "He wants you to walk away."],
  },
  {
    id: "s10-unexpected-prompt",
    channel: "prompt",
    clock: "13:05",
    setup: "A text says you're getting a refund. Then a box pops up on your phone.",
    goal: "Press Cancel. You didn't start this payment.",
    screen: {
      channel: "prompt",
      lead: {
        sender: "024 300 1199",
        text: "PulsePay: Dear customer, you have a refund of GHS 200. Approve the request on your screen now to receive it, or your wallet will be blocked.",
      },
      title: "PulsePay",
      lines: ["Pay GHS 200.00", "To: 024 300 1199", "Enter your PIN to approve"],
    },
    choices: [
      {
        id: "pin",
        label: "Enter my PIN to get the refund",
        correct: false,
        outcome: "The box said Pay, not Receive. GHS 200 left your wallet.",
        loss: 200,
      },
      {
        id: "cancel",
        label: "Cancel. I didn't start this",
        correct: true,
        outcome: "You cancelled. Your money is safe.",
      },
      {
        id: "call",
        label: "Call the number in the text to ask",
        correct: false,
        outcome: "They tell you to approve it fast. That number belongs to the scammer.",
      },
    ],
    signs: ["The box says Pay, not Receive.", "You didn't start any payment."],
  },
];

export function getLevel(id: string): Level | undefined {
  return LEVELS.find((level) => level.id === id);
}

export const PRETEND_BALANCE = 1200;
