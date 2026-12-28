"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Compass,
  Info,
  Mic,
  Shield,
  Target,
  Users,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { SSB_FIVE_DAY_OVERVIEW } from "@/lib/data/conference-data";
import { UserProfile } from "@/types/ssb";

const MODULES = [
  {
    badge: "DAY 1 · STAGE I",
    title: "OIR & PPDT Screening Lab",
    desc: "Timed OIR tests across 5 reasoning domains + Beginner/Intermediate/Advanced, plus PPDT hazy picture observation, story builder, voice narration & GD practice.",
    href: "/academy/day-1",
    icon: Target,
  },
  {
    badge: "DAYS 2–4 · PSYCHOLOGY",
    title: "TAT, WAT, SRT & SDT Battery",
    desc: "Authentic psychological testing modules focused on natural, genuine expression—not memorized templates.",
    href: "/academy/psych",
    icon: Brain,
  },
  {
    badge: "DAYS 2–4 · GTO GROUND",
    title: "All 9 GTO Tasks & AI Discussion",
    desc: "Rules, demonstrations, strategies, mistakes & evaluation criteria for GD, GPE, PGT, HGT, IO, GOR, Lecturette, Command Task, FGT + AI GD practice.",
    href: "/academy/gto",
    icon: Users,
  },
  {
    badge: "DAYS 2–4 · PERSONAL INTERVIEW",
    title: "AI Interview Simulator & PIQ Prep",
    desc: "Covers all 15 interview domains, PIQ-derived probes, adaptive follow-ups, voice conversation, and 8-axis feedback.",
    href: "/interview",
    icon: Mic,
  },
  {
    badge: "DAY 5 · FINALE & BEYOND",
    title: "Conference, Medical & Merit Guide",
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
  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="command-card p-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="max-w-3xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8da668]/40 bg-[#141f18] px-3 py-1 text-xs text-[#b8cf94]">
                <Compass className="h-3.5 w-3.5" />
                Complete 5-Day SSB Selection Framework
              </div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Interactive 5-Day SSB Academy
              </h1>
              <p className="text-sm text-slate-300">
                Understand what assessors observe across Manasa (Psychological Tests), Vacha
                (Personal Interview), and Karmana (GTO Tasks), and practise every stage interactively.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#d1ab56]/30 bg-[#1c180f] p-3.5 text-xs text-[#e8cf91]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
            <span>
              <strong>Important Framework Note:</strong> This five-day schedule is presented as a
              general preparation framework. The exact sequence and scheduling of Stage II
              activities (such as whether GTO or Personal Interview occurs on Day 2, 3, or 4) vary
              between Selection Boards and batches.
            </span>
          </div>
        </div>

        {/* Interactive Module Cards */}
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
                  <h2 className="mt-3 font-display text-lg font-bold text-white">{m.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{m.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#a4be7d]">
                  Launch Interactive Module <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Timeline Breakdown */}
        <div className="command-card p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-white">
            Day-by-Day SSB Selection Flow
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
