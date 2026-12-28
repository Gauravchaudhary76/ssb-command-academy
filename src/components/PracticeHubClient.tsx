"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  ClipboardList,
  Clock,
  Mic,
  Shuffle,
  SlidersHorizontal,
  Target,
  Users,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { UserProfile } from "@/types/ssb";

const PRACTICE_SUITES = [
  {
    id: "oir",
    title: "OIR Mock Tests",
    tag: "Stage I",
    desc: "Timed & untimed reasoning drills across Verbal, Non-Verbal, Logical, Numerical & Patterns.",
    href: "/academy/day-1",
    icon: Target,
  },
  {
    id: "ppdt",
    title: "PPDT Picture + Voice Narration",
    tag: "Stage I",
    desc: "30-second hazy scene viewing, story writing, mic recording & consensus notes.",
    href: "/academy/day-1",
    icon: Clock,
  },
  {
    id: "tat",
    title: "TAT Practice Cards",
    tag: "Psych",
    desc: "4-minute realistic picture apperception stories including Blank Slide 12.",
    href: "/academy/psych",
    icon: Brain,
  },
  {
    id: "wat",
    title: "WAT 15s Speed Association",
    tag: "Psych",
    desc: "Auto-advancing 15-second word stimuli with naturalness & expression evaluation.",
    href: "/academy/psych",
    icon: Brain,
  },
  {
    id: "srt",
    title: "SRT Real-Life Situations",
    tag: "Psych",
    desc: "Triage and crisis decision-making responses with balanced approach benchmarks.",
    href: "/academy/psych",
    icon: ClipboardList,
  },
  {
    id: "sdt",
    title: "SDT Self-Awareness Audit",
    tag: "Psych",
    desc: "Parents, teachers, friends, self, and 5-year aim consistency checks.",
    href: "/academy/psych",
    icon: ClipboardList,
  },
  {
    id: "gto-scenario",
    title: "GTO Scenario & GPE Drill",
    tag: "GTO",
    desc: "Time-distance resource allocation, PGT mechanics & Command Task pivots.",
    href: "/academy/gto",
    icon: Users,
  },
  {
    id: "gd-topics",
    title: "Group Discussion & Lecturette",
    tag: "GTO",
    desc: "Speak aloud or type structured GD/Lecturette arguments with AI follow-up.",
    href: "/academy/gto",
    icon: Users,
  },
  {
    id: "ai-interview",
    title: "AI Personal Interview Simulator",
    tag: "IO Core",
    desc: "Adaptive voice & text IO simulator anchored on your PIQ dossier.",
    href: "/interview",
    icon: Mic,
  },
  {
    id: "defence-gk",
    title: "Defence Knowledge MCQs",
    tag: "GK",
    desc: "Commands, equivalent ranks, operations, exercises, and weapon platforms.",
    href: "/knowledge",
    icon: Target,
  },
];

export function PracticeHubClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [filterTag, setFilterTag] = useState("All");
  const [attempts, setAttempts] = useState<Array<Record<string, unknown>>>([]);

  useEffect(() => {
    fetch("/api/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAttempts(d.attempts || []));
  }, []);

  const filtered =
    filterTag === "All"
      ? PRACTICE_SUITES
      : PRACTICE_SUITES.filter((s) => s.tag === filterTag);

  const randomSuite =
    PRACTICE_SUITES[Math.floor(Math.random() * PRACTICE_SUITES.length)];

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="command-card p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Centralized Practice &amp; Mock Tests Centre
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Launch any timed or untimed module with randomized prompts, difficulty settings, and
              stored explanations.
            </p>
          </div>
          <Link
            href={randomSuite.href}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#7d955b]"
          >
            <Shuffle className="h-4 w-4" /> Launch Random Daily Drill
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400 mr-1" />
          {["All", "Stage I", "Psych", "GTO", "IO Core", "GK"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterTag(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filterTag === t
                  ? "bg-[#6f8550] text-white"
                  : "border border-slate-800 bg-[#0d1420] text-slate-300"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((suite) => {
            const Icon = suite.icon;
            return (
              <Link
                key={suite.id}
                href={suite.href}
                className="command-card command-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono-tech text-[11px] text-[#d1ab56]">
                      {suite.tag}
                    </span>
                    <Icon className="h-4 w-4 text-[#8da668]" />
                  </div>
                  <h2 className="mt-3 font-display text-base font-bold text-white">
                    {suite.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{suite.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#a4be7d]">
                  Start Practice <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Previous Performance Table */}
        <div className="command-card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-white">Recent Practice Log</h2>
          {attempts.length === 0 ? (
            <p className="text-xs text-slate-400">
              No logged scores yet—complete any OIR, GTO, or Defence Quiz drill above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Module</th>
                    <th className="py-2 pr-4">Topic</th>
                    <th className="py-2 pr-4">Difficulty</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  {attempts.map((a, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 font-mono-tech text-[#8da668]">
                        {String(a.module)}
                      </td>
                      <td className="py-2.5 pr-4">{String(a.sub_type)}</td>
                      <td className="py-2.5 pr-4">{String(a.difficulty)}</td>
                      <td className="py-2.5 pr-4 font-mono-tech text-[#d1ab56]">
                        {Number(a.score)}%
                      </td>
                      <td className="py-2.5 text-slate-400">
                        {new Date(String(a.created_at)).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
