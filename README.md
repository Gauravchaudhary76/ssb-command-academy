# Vanguard SSB — AI-Powered Defence Selection Academy

A full-stack Next.js, TypeScript, and Tailwind CSS preparation platform for NDA, CDS, AFCAT, and NCC Special Entry aspirants covering the complete 5-day SSB process.

## Core Modules

- **Command Dashboard**: Readiness ring, daily targets, weekly performance report, strengths/gaps, streak tracking, and defence current affairs.
- **5-Day SSB Academy**:
  - **Day 1 (Stage I)**: OIR timed/untimed tests (Verbal, Non-Verbal, Logical, Numerical, Pattern) across 3 difficulties + PPDT hazy visual observation, story writer, microphone voice narration, GD consensus notes, and history.
  - **Days 2–4 (Psychology)**: TAT (with Blank Slide 12), WAT (15s clock), SRT, and SDT focused on genuine personality expression.
  - **Days 2–4 (GTO Academy)**: All 9 GTO tasks (GD, GPE, PGT, HGT, IO, GOR, Lecturette, Command Task, FGT) with rules, demonstrations, strategies, mistakes, evaluation criteria, and AI discussion practice.
  - **Day 5 (Conference & Beyond)**: Conference protocol, common questions, communication tips, Medical (SMB/AMB), and Merit List guide.
- **AI Personal Interview Simulator**: Adaptive Interviewing Officer engine (voice STT/TTS + text + optional webcam mirror) anchored on your PIQ dossier, with dynamic follow-ups, 8-dimension scoring, contradiction checks, and full transcript archive.
- **Personality & Communication Lab**: Public speaking, active listening, storytelling, and decision-making drills.
- **Defence Knowledge Centre**: Commands/HQs, equivalent military ranks, platforms, operations with publication dates & official source links, and Defence GK MCQs.
- **AI Performance Analytics & Personalized Study Plan**: 7/15/30-day adaptive plans that rebalance as tasks are completed.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and click **Continue as Demo Cadet** (or register your own account).

## Database & AI Configuration

- **Zero-Config Persistence**: Uses built-in `node:sqlite` (`data/ssb-academy.sqlite`) automatically on startup.
- **Supabase Reference Schema**: See `supabase/schema.sql` for Postgres/Supabase table definitions.
- **AI Providers**: Built-in **Adaptive IO Engine** works out of the box without external API keys. Optionally configure `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY` in `.env.local` or via **PIQ & Settings → AI Provider Config** (user-entered keys are encrypted server-side with AES-256-GCM and never exposed to client JS).
