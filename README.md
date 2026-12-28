# Vanguard SSB — AI-Powered Defence Selection Academy

> **Live Web App:** [vanguard-ssb-academy.vercel.app](https://vanguard-ssb-academy.vercel.app) · **Source Code:** [Gauravchaudhary76/ssb-command-academy](https://github.com/Gauravchaudhary76/ssb-command-academy) · **Author:** [Gaurav Chaudhary](https://github.com/Gauravchaudhary76)

A full-stack Next.js 15, React 19, TypeScript, and Tailwind CSS v4 preparation platform for **NDA, CDS, AFCAT, and NCC Special Entry** aspirants covering the complete 5-day Services Selection Board (SSB) process.

---

## Live Access

| Platform | Link | Notes |
| :--- | :--- | :--- |
| **Web App (Production)** | [vanguard-ssb-academy.vercel.app](https://vanguard-ssb-academy.vercel.app) | Deployed on Vercel (Node.js `24.x`) |
| **Repository** | [github.com/Gauravchaudhary76/ssb-command-academy](https://github.com/Gauravchaudhary76/ssb-command-academy) | Source, tests, and Supabase schema |

---

## Core Modules & Features

- **Command Dashboard**: Readiness ring, daily targets, weekly performance report, strengths/gaps breakdown, streak tracking, and defence current affairs.
- **5-Day SSB Academy**:
  - **Day 1 (Stage I)**: OIR timed/untimed tests (Verbal, Non-Verbal, Logical, Numerical, Pattern) across 3 difficulties + PPDT hazy visual observation, story writer, microphone voice narration, GD consensus notes, and history.
  - **Days 2–4 (Psychology)**: TAT (with Blank Slide 12), WAT (15s clock), SRT, and SDT focused on genuine personality expression.
  - **Days 2–4 (GTO Academy)**: All 9 GTO tasks (GD, GPE, PGT, HGT, IO, GOR, Lecturette, Command Task, FGT) with rules, demonstrations, strategies, mistakes, evaluation criteria, and AI discussion practice.
  - **Day 5 (Conference & Beyond)**: Conference protocol, common questions, communication tips, Medical (SMB/AMB), and Merit List guide.
- **AI Personal Interview Simulator**: Adaptive Interviewing Officer engine (voice STT/TTS + text + optional webcam mirror) anchored on your PIQ dossier, with dynamic follow-ups, 8-dimension scoring, contradiction checks, and full transcript archive.
- **Personality & Communication Lab**: Public speaking, active listening, storytelling, and decision-making drills.
- **Defence Knowledge Centre**: Commands/HQs, equivalent military ranks, platforms, operations with publication dates & official source links, and Defence GK MCQs.
- **AI Performance Analytics & Personalized Study Plan**: 7/15/30-day adaptive plans that rebalance as tasks are completed.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Database & Auth:** Built-in `node:sqlite` (`data/ssb-academy.sqlite`), `bcryptjs` + `jose` JWT sessions, optional Supabase Postgres (`supabase/schema.sql`), Zod validation
- **AI Integration:** Built-in local Adaptive IO Engine + optional encrypted BYOK support for Gemini, OpenAI, and Anthropic
- **Testing & Linting:** Vitest, ESLint

---

## Project Architecture

```text
├── src/
│   ├── app/             # Next.js App Router pages and API route handlers
│   ├── components/      # Interactive SSB modules, simulators, and UI components
│   ├── lib/             # SQLite/Supabase persistence, auth, encryption, and AI engine
│   └── types/           # Shared TypeScript interfaces and domain types
└── supabase/
    └── schema.sql       # Optional Postgres / Supabase table definitions
```

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/Gauravchaudhary76/ssb-command-academy.git
cd ssb-command-academy
npm install
```

### 2. Configure Environment & Run Locally
```bash
cp .env.example .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and click **Continue as Demo Cadet** (or register your own account).

### Scripts

- `npm run dev` — Start local Next.js development server
- `npm test` — Run Vitest test suite
- `npx tsc --noEmit` — Run TypeScript type check
- `npm run lint` — Run ESLint
- `npm run build` — Build production bundle
- `npm run start` — Serve production build locally

---

## Environment Variables & Database

| Variable | Default / Options | Notes |
| :--- | :--- | :--- |
| `AUTH_SECRET` | Dev fallback | Session signing secret (use a long random string in production) |
| `AI_DEFAULT_PROVIDER` | `"local"` (`gemini` \| `openai` \| `anthropic` \| `local`) | Default AI engine; `"local"` works with zero external keys |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` | `""` | Optional server-side AI keys; user-entered keys are encrypted with AES-256-GCM |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | `""` | Optional Supabase configuration; leave blank for zero-config `node:sqlite` |

---

## License

MIT © [Gaurav Chaudhary](https://github.com/Gauravchaudhary76)