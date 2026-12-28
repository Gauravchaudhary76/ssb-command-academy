"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Compass,
  HelpCircle,
  Info,
  Layers,
  Mic,
  Shield,
  Target,
  Users,
} from "lucide-react";
import { AppShell } from "./AppShell";
import {
  SSB_ACRONYM_GLOSSARY,
  SSB_FIVE_DAY_OVERVIEW,
  SSB_OLQ_FACTORS,
  SSB_STAGE_WALKTHROUGHS,
  SSB_THREE_PILLARS,
} from "@/lib/data/conference-data";
import { UserProfile } from "@/types/ssb";

const MODULES = [
  {
    badge: "DAY 1 · STAGE I (SCREENING)",
    title: "OIR & PPDT Screening Lab",
    plainTag: "Aptitude test + 30s picture story & group discussion",
    desc: "Timed OIR reasoning tests across 5 domains (Beginner/Intermediate/Advanced) plus hazy PPDT picture observation, story builder, voice narration & GD consensus practice.",
    href: "/academy/day-1",
    icon: Target,
  },
  {
    badge: "DAYS 2–4 · PSYCHOLOGY (MANASA)",
    title: "TAT, WAT, SRT & SDT Battery",
    plainTag: "Written picture stories, 15s words, real-life reactions & self-review",
    desc: "Authentic psychological practice modules with timers and feedback focused on natural, honest expression—never memorized templates.",
    href: "/academy/psych",
    icon: Brain,
  },
  {
    badge: "DAYS 2–4 · GTO GROUND (KARMANA)",
    title: "All 9 GTO Tasks & AI Discussion",
    plainTag: "Group discussions, map planning, obstacle rules, speech & command",
    desc: "Step-by-step rules, demonstrations, strategies, mistakes & evaluation criteria for GD, GPE, PGT, HGT, IO, GOR, Lecturette, Command Task, FGT + AI GD practice.",
    href: "/academy/gto",
    icon: Users,
  },
  {
    badge: "DAYS 2–4 · INTERVIEW (VACHA)",
    title: "AI Interview Simulator & PIQ Prep",
    plainTag: "1-on-1 Interviewing Officer simulation based on your life dossier",
    desc: "Covers all 15 interview domains, PIQ-derived probes, adaptive follow-ups, voice conversation, posture cam, and 8-axis feedback.",
    href: "/interview",
    icon: Mic,
  },
  {
    badge: "DAY 5 · CONFERENCE & BEYOND",
    title: "Conference, Medical & Merit Guide",
    plainTag: "Final board sitting, hospital medicals & All-India Merit List",
    desc: "Board conference protocol, common questions, communication tips, SMB/AMB medical standards, and Final Merit List flow.",
    href: "/academy/conference",
    icon: Shield,
  },
];

export function AcademyOverviewClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [activeStageId, setActiveStageId] = useState<string>("day1");
  const [showGlossary, setShowGlossary] = useState<boolean>(false);

  const activeStage =
    SSB_STAGE_WALKTHROUGHS.find((s) => s.id === activeStageId) ||
    SSB_STAGE_WALKTHROUGHS[1];

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        {/* Hero Intro */}
        <div className="command-card p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8da668]/40 bg-[#141f18] px-3 py-1 text-xs text-[#b8cf94]">
                <Compass className="h-3.5 w-3.5" />
                Beginner-Friendly Guide + Interactive 5-Day Practice
              </div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                How the 5-Day SSB Selection Process Works
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                New to SSB? Start here. Unlike written exams, the Services Selection Board tests
                your whole personality over five days in two stages: <strong>Stage I</strong>{" "}
                (Day 1 elimination screening) and <strong>Stage II</strong> (Days 2–5 holistic
                evaluation by three independent assessors).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowGlossary((g) => !g)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#8da668]"
            >
              <HelpCircle className="h-4 w-4 text-[#d1ab56]" />
              {showGlossary ? "Hide SSB Acronym Decoder" : "SSB Acronym Decoder (OIR, PPDT, TAT...)"}
            </button>
          </div>

          {showGlossary && (
            <div className="grid gap-2.5 rounded-xl border border-slate-800 bg-[#090f1a] p-4 sm:grid-cols-2 lg:grid-cols-3">
              {SSB_ACRONYM_GLOSSARY.map((item) => (
                <div key={item.term} className="rounded-lg border border-slate-800/80 bg-[#0d1420] p-2.5 text-xs">
                  <span className="font-mono-tech font-bold text-[#d1ab56]">{item.term}</span>
                  <p className="mt-0.5 text-slate-300">{item.meaning}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border border-[#d1ab56]/30 bg-[#1c180f] p-3.5 text-xs text-[#e8cf91]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
            <span>
              <strong>Important Framework Note:</strong> This five-day schedule is presented as a
              general preparation framework. The exact sequence and scheduling of Stage II
              activities (such as whether GTO or Personal Interview occurs on Day 2, 3, or 4) vary
              between Selection Boards and batches.
            </span>
          </div>
        </div>

        {/* Interactive Step-by-Step Stage Explorer */}
        <div className="command-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono-tech text-xs text-[#8da668]">
                STEP-BY-STEP INTERACTIVE WALKTHROUGH
              </span>
              <h2 className="font-display text-xl font-bold text-white">
                Explore Each Stage Before You Practice
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Click any stage below to see exact room flow, timings &amp; assessor expectations
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {SSB_STAGE_WALKTHROUGHS.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageId(stage.id)}
                className={`rounded-xl px-3.5 py-2 text-left text-xs transition ${
                  activeStageId === stage.id
                    ? "bg-[#6f8550] text-white font-semibold"
                    : "border border-slate-800 bg-[#090f1a] text-slate-300 hover:border-slate-700"
                }`}
              >
                <span className="block font-mono-tech text-[10px] opacity-80">
                  {stage.stepNumber}
                </span>
                <span>{stage.dayBadge}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#090f1a] p-5 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="max-w-2xl space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#6f8550]/20 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#a4be7d]">
                    {activeStage.dayBadge}
                  </span>
                  {activeStage.eliminationStage && (
                    <span className="rounded border border-[#d1ab56]/40 bg-[#221d11] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#e7ca83]">
                      Elimination Gate
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-bold text-white">{activeStage.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{activeStage.plainSummary}</p>
                <p className="text-xs text-slate-400">
                  <strong className="text-slate-200">Assessor:</strong> {activeStage.whoAssesses}
                </p>
              </div>

              <Link
                href={activeStage.practiceHref}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#7d955b]"
              >
                {activeStage.practiceLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* What happens step by step */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#d1ab56]">
                What Actually Happens (Step-by-Step)
              </h4>
              <div className="grid gap-3 md:grid-cols-3">
                {activeStage.stepByStepFlow.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-[#0d1420] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{item.step}</span>
                      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#8da668]">
                        <Clock className="h-3 w-3" /> {item.timing}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#0d1420] p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#8da668]">
                  What Assessors Look For
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeStage.whatAssessorsLookFor.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8da668]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0d1420] p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64a8d1]">
                  First-Timer Advice
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {activeStage.beginnerTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64a8d1]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Assessor Model & 15 OLQs */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="command-card p-6 lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#8da668]" />
              <h2 className="font-display text-lg font-bold text-white">
                How SSB Evaluates You: The 3-Assessor System
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Three separate officers test you independently through mind, speech, and action so
              one single nervous moment never decides your fate.
            </p>
            <div className="space-y-3">
              {SSB_THREE_PILLARS.map((p) => (
                <div
                  key={p.sanskrit}
                  className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-[#d1ab56]">
                      {p.sanskrit}
                    </span>
                    <span className="text-[11px] font-medium text-[#8da668]">{p.assessor}</span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-400">Tests: {p.tests}</p>
                  <p className="text-xs text-slate-200 leading-relaxed">{p.plainRole}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="command-card p-6 lg:col-span-7 space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                The 15 Officer-Like Qualities (OLQs) in Plain English
              </h2>
              <p className="text-xs text-slate-400">
                All three assessors look for consistent evidence of these 15 trainable qualities
                grouped under 4 factors.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {SSB_OLQ_FACTORS.map((fac) => (
                <div
                  key={fac.factor}
                  className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2"
                >
                  <h3 className="text-xs font-bold text-[#a4be7d]">{fac.factor}</h3>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {fac.qualities.map((q) => (
                      <li key={q} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#d1ab56]" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Module Cards */}
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-white">
            Interactive Practice Modules
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  className="command-card command-card-interactive flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[11px] font-semibold text-[#8da668]">
                        {m.badge}
                      </span>
                      <Icon className="h-5 w-5 text-[#d1ab56]" />
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-white">{m.title}</h3>
                    <p className="mt-1 text-xs font-medium text-[#d1ab56]">{m.plainTag}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{m.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#a4be7d]">
                    Launch Interactive Module <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Quick 5-Day Summary */}
        <div className="command-card p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">
            5-Day Quick Reference Summary
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {SSB_FIVE_DAY_OVERVIEW.map((block) => (
              <div
                key={block.day}
                className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#6f8550]/20 px-2.5 py-0.5 font-mono-tech text-xs font-semibold text-[#a4be7d]">
                    {block.day}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-white">{block.title}</h3>
                <p className="text-xs text-[#d1ab56]">{block.note}</p>
                <ul className="space-y-1.5 pt-1 text-xs text-slate-300">
                  {block.keyActivities.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8da668]" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
