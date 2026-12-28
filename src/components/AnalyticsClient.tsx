"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Mic,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { MetricBar, ReadinessRing, WeeklyActivityBars } from "./ReadinessCharts";
import { AnalyticsSummary } from "@/lib/analytics";
import { UserProfile } from "@/types/ssb";

export function AnalyticsClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  useEffect(() => {
    fetch("/api/dashboard", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAnalytics(d.analytics || null));
  }, []);

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div>
          <span className="font-mono-tech text-xs text-[#8da668]">
            UNIFIED AI PERFORMANCE DASHBOARD
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Interview, Virtual GTO &amp; Communication Telemetry
          </h1>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#d1ab56]/30 bg-[#1c170d] p-3.5 text-xs text-[#e7ca83]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
          <span>
            <strong>Practice Analytics Only:</strong> Metrics track your practice consistency,
            communication fluency, GTO planning logic, and interview clarity inside Vanguard SSB.
            They are NOT official SSB OLQ assessments or selection predictions.
          </span>
        </div>

        {!analytics ? (
          <p className="text-sm text-slate-400">Loading unified performance telemetry...</p>
        ) : (
          <div className="space-y-6">
            {/* Unified 4-KPI Strip */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="command-card p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>AI Interview Score</span>
                  <Mic className="h-4 w-4 text-[#d1ab56]" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {analytics.interviewAvgScore > 0 ? `${analytics.interviewAvgScore}%` : "—"}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {analytics.recentInterviews.length} completed mock interviews
                </p>
              </div>

              <div className="command-card p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Virtual GTO Performance</span>
                  <Users className="h-4 w-4 text-[#8da668]" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {analytics.gtoAvgScore > 0 ? `${analytics.gtoAvgScore}%` : "—"}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {analytics.gtoSimCount} GTO drills &amp; sims logged
                </p>
              </div>

              <div className="command-card p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Communication Score</span>
                  <Sparkles className="h-4 w-4 text-[#64a8d1]" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-white">
                  {analytics.commCoachScore > 0 ? `${analytics.commCoachScore}%` : "—"}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {analytics.avgWpm > 0
                    ? `${analytics.avgWpm} WPM · ${analytics.avgFillerCount} avg fillers`
                    : `${analytics.commSessionCount} speech sessions`}
                </p>
              </div>

              <div className="command-card p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Weekly Improvement</span>
                  <TrendingUp className="h-4 w-4 text-[#8da668]" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#a4be7d]">
                  {analytics.weeklyImprovement >= 0
                    ? `+${analytics.weeklyImprovement}%`
                    : `${analytics.weeklyImprovement}%`}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  7-day score trend · {analytics.totalSessions} total sessions
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="command-card p-6 lg:col-span-4 flex flex-col items-center justify-center text-center space-y-3">
                <ReadinessRing
                  score={analytics.overallReadiness}
                  label="Practice Index"
                  size={160}
                />
                <p className="text-xs text-slate-300">
                  Unified index across Interview, GTO, Psych, Screening &amp; Communication
                </p>
                <p className="font-mono-tech text-xs text-[#d1ab56]">
                  Avg Drill Time: {Math.max(1, Math.round(analytics.avgResponseTimeSec / 60))} mins
                </p>
              </div>

              <div className="command-card p-6 lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white">
                    7-Day Activity &amp; Cross-Module Breakdown
                  </h2>
                  <BarChart3 className="h-4 w-4 text-[#8da668]" />
                </div>
                <WeeklyActivityBars data={analytics.weeklyActivity} />
                <div className="grid gap-3 pt-3 sm:grid-cols-2">
                  {analytics.moduleBreakdown.map((m) => (
                    <MetricBar
                      key={m.label}
                      label={m.label}
                      value={m.score}
                      sessions={m.sessions}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Development Plan + Daily Practice Recommendations */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="command-card p-6 lg:col-span-7 space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Personalized 3-Pillar Development Plan
                </h2>
                <div className="space-y-3">
                  {analytics.developmentPlan.map((dp) => (
                    <div
                      key={dp.phase}
                      className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-1 text-xs"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold text-white">{dp.phase}</span>
                        <span className="font-mono-tech text-[#d1ab56]">{dp.focus}</span>
                      </div>
                      <p className="text-slate-300">{dp.action}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="command-card p-6 lg:col-span-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Daily Recommendations &amp; Focus Gaps
                </h2>
                <div className="space-y-2 text-xs">
                  <p className="font-semibold text-[#8da668]">Strongest Areas:</p>
                  {analytics.strengths.map((s) => (
                    <p key={s} className="rounded-lg bg-[#090f1a] p-2.5 text-slate-200">
                      • {s}
                    </p>
                  ))}
                  <p className="pt-2 font-semibold text-[#d1ab56]">Areas Requiring Attention:</p>
                  {analytics.improvements.map((im) => (
                    <p key={im} className="rounded-lg bg-[#090f1a] p-2.5 text-slate-200">
                      • {im}
                    </p>
                  ))}
                  <p className="pt-2 font-semibold text-[#64a8d1]">Today&apos;s AI Recommendations:</p>
                  {analytics.dailyRecommendations.map((rec, i) => (
                    <p key={i} className="rounded-lg bg-[#090f1a] p-2.5 text-slate-200">
                      {i + 1}. {rec}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Historical Comparisons */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="command-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white">
                    Historical Interview Comparisons
                  </h2>
                  <Link href="/interview" className="text-xs text-[#8da668] hover:underline inline-flex items-center gap-1">
                    Open Coach <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
                {analytics.recentInterviews.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Complete mock interviews to compare score progression over time.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {analytics.recentInterviews.map((iv) => (
                      <div
                        key={iv.id}
                        className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">
                            {iv.entryType} ({iv.mode.toUpperCase()}) ·{" "}
                            {new Date(iv.createdAt).toLocaleDateString()}
                          </span>
                          <span className="font-mono-tech text-[#8da668]">{iv.overallScore}%</span>
                        </div>
                        <p className="mt-1 text-slate-400">{iv.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="command-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white">
                    Virtual GTO Simulation History
                  </h2>
                  <Link href="/academy/gto" className="text-xs text-[#8da668] hover:underline inline-flex items-center gap-1">
                    Open GTO Sim <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
                {analytics.recentGtoSims.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Complete a Virtual GD, GPE Map, Lecturette, or Command Task to track history.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {analytics.recentGtoSims.map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs"
                      >
                        <div>
                          <span className="font-mono-tech text-[11px] text-[#8da668]">
                            {g.simType}
                          </span>
                          <p className="font-semibold text-white">{g.title}</p>
                        </div>
                        <span className="font-mono-tech text-[#d1ab56]">{g.score}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
