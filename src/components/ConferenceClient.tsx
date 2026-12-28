"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  HeartPulse,
  Mic,
  ShieldCheck,
  Award,
  ArrowRight,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { CONFERENCE_GUIDE } from "@/lib/data/conference-data";
import { UserProfile } from "@/types/ssb";

const INTERVIEW_TOPICS = [
  "Personal Background & Hometown",
  "Family Dynamics & Values",
  "Educational Trajectory",
  "Academic Subjects & Projects",
  "Hobbies & Genuine Interests",
  "Friends & Social Relationships",
  "Leadership Experiences",
  "Achievements & Failures",
  "Strengths & Weaknesses",
  "Daily Routine & Time Management",
  "Sports & Extracurriculars",
  "Current Affairs (National/Global)",
  "Defence Knowledge & Entry Roles",
  "Reasons for Joining Armed Forces",
  "Situational & Decision-Making Probes",
];

export function ConferenceClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [checkedTips, setCheckedTips] = useState<number[]>([]);

  function toggleTip(i: number) {
    setCheckedTips((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="command-card p-6 space-y-3">
          <span className="font-mono-tech text-xs text-[#8da668]">
            DAY 5 · BOARD CONFERENCE &amp; POST-SSB STAGES
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Conference Guide, Medical Board &amp; Merit List
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">{CONFERENCE_GUIDE.purpose}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Common Questions & Tips */}
          <div className="command-card p-6 lg:col-span-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Commonly Asked Conference Questions
            </h2>
            <div className="space-y-2.5">
              {CONFERENCE_GUIDE.commonQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs text-slate-200"
                >
                  <span className="font-mono-tech mr-2 text-[#d1ab56]">0{idx + 1}.</span>
                  {q}
                </div>
              ))}
            </div>

            <div className="pt-2 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8da668]">
                Conference Bearing &amp; Communication Checklist
              </h3>
              {CONFERENCE_GUIDE.communicationTips.map((tip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleTip(idx)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition ${
                    checkedTips.includes(idx)
                      ? "border-[#8da668]/40 bg-[#121d14] text-slate-100"
                      : "border-slate-800 bg-[#090f1a] text-slate-300"
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      checkedTips.includes(idx) ? "text-[#8da668]" : "text-slate-600"
                    }`}
                  />
                  <span>{tip}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Outcomes + Medical + Merit */}
          <div className="space-y-6 lg:col-span-6">
            <div className="command-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                What Happens After the Conference
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#8da668]/30 bg-[#111b13] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#a4be7d]">
                    <Award className="h-4 w-4" />
                    Recommended Candidates
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {CONFERENCE_GUIDE.afterConference.recommended.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-700 bg-[#090f1a] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                    <ClipboardCheck className="h-4 w-4 text-[#d1ab56]" />
                    Non-Recommended Candidates
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {CONFERENCE_GUIDE.afterConference.nonRecommended.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="command-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-[#64a8d1]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Subsequent Medical &amp; Merit-List Stages
                </h2>
              </div>
              {CONFERENCE_GUIDE.postSsbStages.map((st, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5">
                  <p className="text-xs font-semibold text-[#d1ab56]">{st.stage}</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">{st.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 15-Topic Personal Interview Coverage Grid */}
        <div className="command-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                15 Core Personal Interview Preparation Domains
              </h2>
              <p className="text-xs text-slate-400">
                All 15 areas are dynamically tested in the AI Interview Simulator and anchored via
                your PIQ dossier.
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-[#8da668]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#8da668]" /> Edit PIQ &amp; Generate Questions
              </Link>
              <Link
                href="/interview"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6f8550] px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Mic className="h-3.5 w-3.5" /> Start Mock Interview <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {INTERVIEW_TOPICS.map((topic, idx) => (
              <div
                key={topic}
                className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs text-slate-200"
              >
                <span className="font-mono-tech text-[10px] text-[#8da668]">
                  DOMAIN {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="mt-1 font-medium">{topic}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
