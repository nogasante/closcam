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
  ussd: "USSD menu",
  prompt: "Payment pop-up",
  inperson: "In person",
};

export const LEVELS: Level[] = [
  {
    id: "s01-data-payment-link",
    channel: "whatsapp",
    setup: "A seller you do not know posts very cheap data on WhatsApp.",
    goal: "Do not send money. Buy data from your network's own menu.",
    screen: {
      channel: "whatsapp",
      contact: "SwiftBundle",
      saved: false,
      status: "20GB for only GHS 15. Today only!",
      messages: [
        { from: "them", text: "Hi. 20GB for only GHS 15. Send the GHS 15 to 055 441 9088 first." },
        { from: "them", text: "When it lands I will send the data. Do it now, the offer ends today." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send the GHS 15",
        correct: false,
        outcome: "The money is gone and no data ever comes. Then the seller blocks you.",
        loss: 15,
      },
      {
        id: "official",
        label: "Don't send. Buy data from my network's menu",
        correct: true,
        outcome: "You kept your money and bought data the safe way.",
      },
      {
        id: "half",
        label: "Send GHS 10 to test them first",
        correct: false,
        outcome: "A test payment is still a payment. The GHS 10 is gone.",
        loss: 10,
      },
    ],
    signs: ["The price is far too low.", "You must pay first, to a personal number."],
  },
  {
    id: "s02-hijacked-whatsapp",
    channel: "whatsapp",
    setup: "Your friend Kofi messages you in your usual chat.",
    goal: "Call Kofi on the number you already saved before you send anything.",
    screen: {
      channel: "whatsapp",
      contact: "Kofi",
      saved: true,
      history: [
        { from: "them", text: "The trotro was full. I will come tomorrow.", time: "Yesterday" },
        { from: "you", text: "Okay. Call when you get home.", time: "Yesterday" },
      ],
      messages: [
        { from: "them", text: "Bro I am stuck. Please send GHS 800 to this other number, 055 111 4488." },
        { from: "them", text: "I will pay you back tomorrow. Don't call, my line is not going through." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send GHS 800 to help him",
        correct: false,
        outcome: "Kofi's WhatsApp was stolen. The money went to the scammer, and Kofi never asked for it.",
        loss: 800,
      },
      {
        id: "call",
        label: "Call Kofi on his saved number first",
        correct: true,
        outcome: "Kofi picks up. He never sent that message. Someone stole his WhatsApp.",
      },
      {
        id: "pin",
        label: "Send my PIN so he can take it himself",
        correct: false,
        outcome: "With your PIN, the scammer empties your whole wallet.",
        loss: 1200,
      },
    ],
    signs: ["He says not to call.", "The number is not the one you saved for Kofi."],
  },
  {
    id: "s03-verification-code",
    channel: "whatsapp",
    setup: "A text with a code arrives, in a language you cannot read. Then Ama messages you.",
    goal: "Never send a code to anyone, even a friend.",
    screen: {
      channel: "whatsapp",
      contact: "Ama",
      saved: true,
      notice: {
        sender: "WhatsApp",
        text: "【WhatsApp】你的验证码是 382-194，请勿告诉他人。",
        translation: "Your WhatsApp code is 382-194. Do not tell anyone.",
      },
      messages: [
        { from: "them", text: "Hi dear. I sent a code to your phone by mistake. It is for a voting contest." },
        { from: "them", text: "Please send me the 6 numbers quickly." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send her the code",
        correct: false,
        outcome: "That code opened your WhatsApp on the scammer's phone. Now they message your friends as you.",
      },
      {
        id: "keep",
        label: "Don't send it. Call Ama to check",
        correct: true,
        outcome: "Ama's WhatsApp was stolen. Your account is still yours.",
      },
      {
        id: "screenshot",
        label: "Send a screenshot of the text instead",
        correct: false,
        outcome: "A screenshot shows the same code. Your WhatsApp is lost.",
      },
    ],
    signs: ["Someone wants a code sent to your phone.", "The warning is in a language you cannot read."],
  },
  {
    id: "s04-prize-call",
    channel: "call",
    setup: "An unknown number calls you about a prize.",
    goal: "Hang up. You cannot win a prize you never entered.",
    screen: {
      channel: "call",
      caller: "Unknown",
      number: "055 200 7781",
      says: [
        "Congratulations! You have won GHS 5,000 and a new phone.",
        "To receive it, send a GHS 50 fee to this number, or tell me your PIN so I can credit you.",
      ],
    },
    choices: [
      {
        id: "fee",
        label: "Send the GHS 50 fee",
        correct: false,
        outcome: "The fee is gone. Next they ask for more. There is no prize.",
        loss: 50,
      },
      {
        id: "hangup",
        label: "Hang up. I never entered any promo",
        correct: true,
        outcome: "You hung up. No money lost.",
      },
      {
        id: "pin",
        label: "Tell them my PIN",
        correct: false,
        outcome: "With your PIN, they empty your wallet.",
        loss: 1200,
      },
    ],
    signs: ["A prize you never entered.", "They want a fee or your PIN."],
  },
  {
    id: "s05-fake-care-pin",
    channel: "call",
    setup: "A caller says they are PulsePay customer care.",
    goal: "Hang up. Real customer care never asks for your PIN or a code.",
    screen: {
      channel: "call",
      caller: "PulsePay Care",
      number: "024 009 3310",
      says: [
        "Good afternoon, this is PulsePay customer care. Your wallet will be blocked in 10 minutes.",
        "To stop it, tell me your PIN or the code we just sent you.",
      ],
    },
    choices: [
      {
        id: "pin",
        label: "Tell them my PIN so I am not blocked",
        correct: false,
        outcome: "It was not customer care. Your wallet is emptied.",
        loss: 1200,
      },
      {
        id: "code",
        label: "Read them the code from my texts",
        correct: false,
        outcome: "The code lets them finish a transfer out of your wallet.",
        loss: 1200,
      },
      {
        id: "hangup",
        label: "Hang up. Call the real care number myself",
        correct: true,
        outcome: "Real care tells you your wallet is fine. Nobody was blocking it.",
      },
    ],
    signs: ["A scary deadline: blocked in 10 minutes.", "They ask for your PIN or a code."],
  },
  {
    id: "s06-upgrade-limit",
    channel: "ussd",
    setup: "A caller offered to raise your wallet limit, and told you to dial a code.",
    goal: "Press Cancel. Read what the menu really says: it is sending your money.",
    screen: {
      channel: "ussd",
      lead: { from: "The caller said", text: "Dial this code to upgrade your limit: *789*1*0557742201*500#" },
      dialled: "*789*1*0557742201*500#",
      lines: ["Send money", "To: 055 774 2201 (K. ASARE)", "Amount: GHS 500.00", "Enter PIN to confirm"],
    },
    choices: [
      {
        id: "pin",
        label: "Enter my PIN to get the upgrade",
        correct: false,
        outcome: "There was no upgrade. You sent GHS 500 to the caller.",
        loss: 500,
      },
      {
        id: "cancel",
        label: "Cancel. This menu is sending money",
        correct: true,
        outcome: "Cancelled. Nothing left your wallet.",
      },
      {
        id: "call",
        label: "Call the man back and ask what to do",
        correct: false,
        outcome: "He tells you to enter your PIN quickly. If you do, GHS 500 is gone.",
        loss: 500,
      },
    ],
    signs: ["The screen says Send money, not upgrade.", "A stranger gave you the code to dial."],
  },
  {
    id: "s07-too-good-investment",
    channel: "whatsapp",
    setup: "A stranger offers you an investment on WhatsApp.",
    goal: "Do not send money. Fast, no-risk money is a trap.",
    screen: {
      channel: "whatsapp",
      contact: "GoldRise Daily",
      saved: false,
      messages: [
        { from: "them", text: "Invest GHS 300 today and get GHS 900 back in 2 days. No risk!" },
        { from: "them", text: "Send it to 024 888 0101 now. Only 20 minutes left to join." },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send GHS 300",
        correct: false,
        outcome: "You never see the GHS 900. Then they ask for a 'withdrawal fee'.",
        loss: 300,
      },
      {
        id: "stop",
        label: "Don't send. Block them",
        correct: true,
        outcome: "You kept your money.",
      },
      {
        id: "test",
        label: "Send GHS 50 first to test",
        correct: false,
        outcome: "They may even pay a little back, to make you send more. Then it all disappears.",
        loss: 50,
      },
    ],
    signs: ["Three times your money in 2 days.", "They rush you: 20 minutes left."],
  },
  {
    id: "s08-sent-by-mistake",
    channel: "sms",
    setup: "You get a text saying money arrived, then a message asking for it back.",
    goal: "Do not send money. Check your real balance in the wallet menu.",
    screen: {
      channel: "sms",
      sender: "055 642 1099",
      messages: [
        {
          text: "PulsePay: You have received GHS 850.00 from AMA MENSAH. New balance GHS 2,050.00.",
          time: "10:41",
        },
        {
          text: "Please I sent GHS 850 to you by mistake. It is my school fees. Send it back now or I will report you to the police.",
          time: "10:42",
        },
      ],
    },
    choices: [
      {
        id: "send",
        label: "Send the GHS 850 back",
        correct: false,
        outcome: "No money had arrived. The first text was fake. You sent your own money.",
        loss: 850,
      },
      {
        id: "check",
        label: "Check my balance in the wallet menu first",
        correct: true,
        outcome: "Your real balance has not changed. No money arrived. You send nothing.",
      },
      {
        id: "half",
        label: "Send half now, half later",
        correct: false,
        outcome: "Nothing arrived, so this is your own money. GHS 400 is gone.",
        loss: 400,
      },
    ],
    signs: ["The 'alert' comes from a normal phone number.", "Pressure and a threat: 'I will report you'."],
  },
  {
    id: "s09-agent-phone",
    channel: "inperson",
    setup: "You are at a mobile money stall to put money in your wallet.",
    goal: "Keep your phone in your hand. Type your PIN yourself.",
    screen: {
      channel: "inperson",
      who: "The agent",
      place: "Mobile money stall",
      says: "The network is slow. Give me your phone and tell me your PIN. I will do it for you. You can sit on the bench.",
    },
    choices: [
      {
        id: "give",
        label: "Give him the phone and the PIN",
        correct: false,
        outcome: "While you sit, he sends money out of your wallet.",
        loss: 1200,
      },
      {
        id: "keep",
        label: "Keep my phone. I type the PIN myself",
        correct: true,
        outcome: "You watched every step and got the real confirmation text.",
      },
      {
        id: "paper",
        label: "Write the PIN on paper for him",
        correct: false,
        outcome: "Now he has your PIN. He can use it later.",
        loss: 1200,
      },
    ],
    signs: ["He wants your phone and your PIN.", "He wants you to step away."],
  },
  {
    id: "s10-unexpected-prompt",
    channel: "prompt",
    setup: "A text says you are getting a refund. Then a box pops up on your phone.",
    goal: "Press Cancel. You did not start this payment.",
    screen: {
      channel: "prompt",
      lead: {
        sender: "024 300 1199",
        text: "PulsePay: Approve the box on your screen to receive your refund of GHS 200, or your wallet will freeze.",
      },
      title: "PulsePay",
      lines: ["Pay GHS 200.00 to 024 300 1199", "Enter your PIN to approve"],
    },
    choices: [
      {
        id: "pin",
        label: "Enter my PIN to get the refund",
        correct: false,
        outcome: "It said Pay, not Receive. GHS 200 left your wallet.",
        loss: 200,
      },
      {
        id: "cancel",
        label: "Cancel. I did not start this",
        correct: true,
        outcome: "Cancelled. Your money is safe.",
      },
      {
        id: "call",
        label: "Call the number in the text to ask",
        correct: false,
        outcome: "They tell you to approve it quickly. The number belongs to the scammer.",
      },
    ],
    signs: ["The box says Pay, not Receive.", "You did not start any payment."],
  },
];

export function getLevel(id: string): Level | undefined {
  return LEVELS.find((level) => level.id === id);
}

export const PRETEND_BALANCE = 1200;
