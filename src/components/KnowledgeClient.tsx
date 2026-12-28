"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Shield,
  XCircle,
} from "lucide-react";
import { AppShell } from "./AppShell";
import {
  COMMAND_HQS,
  DEFENCE_BRIEFINGS,
  DEFENCE_QUIZZES,
  RANK_EQUIVALENCE,
} from "@/lib/data/defence-knowledge";
import { UserProfile } from "@/types/ssb";

export function KnowledgeClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [tab, setTab] = useState<"briefings" | "commands" | "ranks" | "quiz">("briefings");
  const [catFilter, setCatFilter] = useState("All");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{
    correct: number;
    total: number;
    percentScore: number;
    breakdown: Array<{
      questionId: string;
      isCorrect: boolean;
      correctIndex: number;
      explanation: string;
    }>;
  } | null>(null);

  const filteredBriefs =
    catFilter === "All"
      ? DEFENCE_BRIEFINGS
      : DEFENCE_BRIEFINGS.filter((b) => b.category === catFilter);

  async function submitQuiz() {
    const res = await fetch("/api/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers: DEFENCE_QUIZZES.map((q) => ({
          questionId: q.id,
          selectedIndex: answers[q.id] ?? -1,
        })),
        durationSec: 120,
      }),
    });
    const data = await res.json();
    if (res.ok) setQuizResult(data);
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div>
          <span className="font-mono-tech text-xs text-[#8da668]">
            DEFENCE KNOWLEDGE &amp; CURRENT AFFAIRS
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Armed Forces Knowledge Centre
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Commands, equivalent ranks, platforms, historic operations, and cited current defence
            developments with daily MCQs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: "briefings", label: "Current Affairs & Platforms", icon: BookOpen },
            { id: "commands", label: "Commands & Formations", icon: Compass },
            { id: "ranks", label: "Military Ranks Equivalence", icon: Shield },
            { id: "quiz", label: "Daily Defence MCQ Quiz", icon: HelpCircle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === t.id
                    ? "bg-[#6f8550] text-white"
                    : "border border-slate-800 bg-[#0d1420] text-slate-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "briefings" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                "All",
                "Indian Army",
                "Indian Navy",
                "Indian Air Force",
                "Operations & Exercises",
                "Weapons & Platforms",
                "Current Affairs",
              ].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    catFilter === cat
                      ? "bg-[#6f8550] text-white"
                      : "border border-slate-800 bg-[#090f1a] text-slate-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredBriefs.map((item) => (
                <div key={item.id} className="command-card p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#6f8550]/20 px-2.5 py-0.5 font-mono-tech text-[11px] text-[#a4be7d]">
                      {item.category}
                    </span>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      Published: {item.publishedDate}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">{item.title}</h2>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.summary}</p>
                  <ul className="space-y-1 text-xs text-slate-400">
                    {item.keyFacts.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#d1ab56]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-1">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#64a8d1] hover:underline"
                    >
                      Source: {item.sourceName} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "commands" && (
          <div className="command-card p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2.5 pr-4">Service</th>
                  <th className="py-2.5 pr-4">Command</th>
                  <th className="py-2.5 pr-4">Headquarters</th>
                  <th className="py-2.5">Operational / Training Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {COMMAND_HQS.map((c, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-4 font-mono-tech text-[#8da668]">{c.service}</td>
                    <td className="py-2.5 pr-4 font-semibold text-white">{c.command}</td>
                    <td className="py-2.5 pr-4 text-[#d1ab56]">{c.headquarters}</td>
                    <td className="py-2.5 text-slate-300">{c.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "ranks" && (
          <div className="command-card p-6 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2.5 pr-4">Tier</th>
                  <th className="py-2.5 pr-4">Indian Army</th>
                  <th className="py-2.5 pr-4">Indian Navy</th>
                  <th className="py-2.5">Indian Air Force</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {RANK_EQUIVALENCE.map((r) => (
                  <tr key={r.level}>
                    <td className="py-2.5 pr-4 font-mono-tech text-[#d1ab56]">{r.level}</td>
                    <td className="py-2.5 pr-4 font-semibold">{r.army}</td>
                    <td className="py-2.5 pr-4 font-semibold">{r.navy}</td>
                    <td className="py-2.5 font-semibold">{r.airForce}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "quiz" && (
          <div className="space-y-4">
            <div className="command-card p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Daily Defence &amp; Current Affairs Quiz
                </h2>
                <p className="text-xs text-slate-400">
                  {quizResult
                    ? `Scored ${quizResult.correct}/${quizResult.total} (${quizResult.percentScore}%) — saved to your analytics.`
                    : "Answer all 6 questions to record your Defence GK score."}
                </p>
              </div>
              {!quizResult ? (
                <button
                  onClick={submitQuiz}
                  className="rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7d955b]"
                >
                  Submit Quiz ({Object.keys(answers).length}/{DEFENCE_QUIZZES.length})
                </button>
              ) : (
                <button
                  onClick={() => {
                    setQuizResult(null);
                    setAnswers({});
                  }}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
                >
                  Retake Quiz
                </button>
              )}
            </div>

            {DEFENCE_QUIZZES.map((q, idx) => {
              const res = quizResult?.breakdown.find((b) => b.questionId === q.id);
              return (
                <div key={q.id} className="command-card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] text-[#8da668]">
                      Q{idx + 1} · {q.topic}
                    </span>
                    {res && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          res.isCorrect ? "text-[#8da668]" : "text-red-400"
                        }`}
                      >
                        {res.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        {res.isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white">{q.question}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = answers[q.id] === optIdx;
                      const isRight = res?.correctIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          disabled={Boolean(quizResult)}
                          onClick={() => setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                          className={`rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                            isRight
                              ? "border-[#8da668] bg-[#162418] text-white"
                              : selected
                              ? "border-[#d1ab56] bg-[#1e1a10] text-white"
                              : "border-slate-800 bg-[#090f1a] text-slate-300"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {res && (
                    <p className="rounded-lg border border-slate-800 bg-[#090f1a] p-2.5 text-xs text-slate-300">
                      <strong className="text-[#a4be7d]">Note:</strong> {res.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
