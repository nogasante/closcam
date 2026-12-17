# CloScam

**CloScam: shut scammers out before they get in.**

## Pitch

An in-app training simulator that walks Ghana mobile money users through realistic scam texts, chats and calls, scores their responses, and teaches the official red flags, without sending any real messages or collecting personal data.

CloScam is a free, no-login trainer for a phone browser. People practise the channels they actually see: a WhatsApp chat, a text message, a phone call, a USSD menu, a pay pop-up and a person at a stall. It is built so anyone, from a child to an older person, can play: big text, three choices, and a Read it button. Every fake surface is marked SIMULATION / TRAINING / NOT AFFILIATED. Names inside the drills are fictional (PulsePay, SwiftBundle, GoldRise Daily). Official names appear only as citations on the sources and feedback screens.

This is not the first scam-training app. It is a free trainer built for Ghana mobile money, using local official advisories and the channels people here get scammed on.

Built for [GenHacks](https://genhacks-open.devpost.com/). Deadline: 26 December 2026, 10:00 pm Africa/Accra. Work in this repository started after the hackathon start (after 1 November 2026).

## How to run

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 in a phone browser, or in a narrow desktop window. No account, API key, or environment variable is required.

## Screens

CloScam is a game. You play ten levels, each one a real kind of Ghana mobile money scam on a safe fake phone.

- `/` the level map: your rank, points bar, stars and hearts, the next level to play, the ten levels on a path, and two bonus levels (a live security call and locking your WhatsApp).
- `/drills/[id]` a level. Each scam shows up the way it really comes: a WhatsApp chat, a text message, a phone call, a USSD menu, a pay pop-up, or a person at a mobile money stall. A 60-second clock runs. You pick A, B or C, or tap Cancel or Hang up on the scam screen itself. Big text and buttons, plain words. Read it reads the scene out loud. Help shows the warning signs but caps you at 2 stars. Answer safely to clear the level and win stars and points; get caught and you lose a heart. Three safe answers in a row win a heart back.
- `/score` trophies: your rank (New eyes, Sharp eyes, Scam spotter, Scam buster, MoMo guardian), six trophies, every level with its stars, and a button to challenge a friend.
- `/toolkit` check a message you are unsure about (it runs only in the browser), six rules, tap-to-call report lines and sources. Out of hearts? Read the six rules here to refill them.
- `/call` and `/protect` the two bonus levels.

Old addresses (`/train`, `/hub`, `/drills`, `/tools`, `/checklist`, `/sources`, `/disclaimer`, `/feedback/[id]`) redirect to the new screens.

A production build:

```bash
npm run build
npm start
```

Then open http://localhost:3000.

Nothing in the app sends an SMS, a chat, a call, or a payment. Do not type a real PIN. The drills use choice buttons only.

## Deploy on Vercel

1. Import this GitHub repository in the Vercel dashboard, or run the Vercel CLI from the repository root.
2. Framework preset: Next.js. Root directory: the repository root.
3. Build command: `npm run build`. Output: the Next.js default.
4. Optional, server only: set `closcam_gemini_api` (the name used on Vercel Preview and Production) or `GEMINI_API_KEY`. Either one turns on Gemini for the live call at `/api/call`. If neither is set, those routes use the Vercel AI Gateway when its own credentials are present, then a local script or rules check. Do not commit a value. The app never sends the key to the browser and does not log it. Do not add an analytics product that identifies people.
5. Deploy. Progress stays in the browser. `/api/call` is the only server call while community features are off.

See `.env.example` for the variable names.

## Tools used

- Next.js 16 (App Router) and React 19, for the training app
- TypeScript 5
- Tailwind CSS 4
- Framer Motion, MIT, for message entrance
- Lucide icons, ISC
- Outfit (headings and body text), SIL Open Font License 1.1, via Fontsource
- Space Grotesk, SIL Open Font License 1.1, via Fontsource, for points, timers and numbers
- Vercel AI SDK, Apache-2.0, and `@ai-sdk/google`, for the optional live-call line
- Grok (xAI) and Claude Code (Anthropic), as AI assistants for writing and reviewing code
## Community features (off by default)

The server scam checker (`/check`), community reports (`/report`), the public lookup API (`/api/v1/*`) and free API keys (`/developers`) are kept in the code but switched off. While off, those pages and routes answer 404 and nothing is sent to a server from the Toolkit. To switch them on, set `CLOSCAM_COMMUNITY=on` on the server and rebuild.

- Osebow (osebow.com, by Cecil Anglow) is a community fraud database. It has no public API, so CloScam does not scrape it. When a check contains a Ghana number, the page links to osebow.com, osebow.com/report, and osebow.com/business. `lib/check/lists.ts` keeps an empty adapter for an official API later.
- CloScam community reports live at `/report`. A number is flagged only after 3 different reporters. Evidence is not published and does not flag an entry by itself. The model never writes a report. The server calls Supabase with `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` only. There is no service role key. Set `COMMUNITY_REPORTER_SALT` in production. Without those variables, reports stay in `.data/community-flags.json` on that machine. Apply `supabase/migrations/20261127_community_flags.sql` before the hosted checker can persist.
- Public read API: `GET /api/v1/lookup?type=phone|url|business&q=`. Free keys are created at `/developers`. Spec: `/api/v1/openapi.json`.
- ESLint 9, with eslint-config-next
- Node.js
- Vercel, for the public deploy
- GitHub, for the public repository

Room art, the in-app phone frame, and the chat wallpaper are original and drawn in the app. Low-poly kits were not used after a box scene read as a placeholder.


With community features off: no database, no authentication service, no payments SDK, and no analytics SDK. Next.js anonymous framework telemetry is turned off in the npm scripts (`NEXT_TELEMETRY_DISABLED=1`). Drill scripts are static JSON in `data/scenarios.json`. Optional progress is stored only in the browser, under the key `closcam-progress`, and holds drill ids, first-try results, and a timestamp. No name is attached.

## Privacy

CloScam does not collect personal data. It does not ask for a name, phone number, PIN, OTP, WhatsApp code, or contacts. Text pasted into the Toolkit checker is read in the browser only and is never stored or sent. In the live call, what you type is sent to the server, with numbers removed, to write the caller's next line. Completing the drills does not guarantee safety.

## Docs

- [Product requirements](docs/CloScam-PRD.md)
- [Drill scripts](docs/scenarios.md)

If the two files differ on a drill, `docs/scenarios.md` is the source of truth for scripts, choices, red flags, lessons, and sources.

## Licence

MIT. See [LICENSE](LICENSE).
