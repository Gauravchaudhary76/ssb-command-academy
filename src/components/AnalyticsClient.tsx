"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, ShieldAlert, TrendingUp } from "lucide-react";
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
            AI PERFORMANCE ANALYTICS
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Preparation Readiness &amp; Telemetry
          </h1>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#d1ab56]/30 bg-[#1c170d] p-3.5 text-xs text-[#e7ca83]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
          <span>
            <strong>Preparation Guidance Only:</strong> These metrics track your practice
            accuracy, consistency, response speed, and interview structure inside Vanguard SSB.
            They never claim to predict official SSB Board selection or medical outcomes.
          </span>
        </div>

        {!analytics ? (
          <p className="text-sm text-slate-400">Loading performance telemetry...</p>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="command-card p-6 lg:col-span-4 flex flex-col items-center justify-center text-center space-y-3">
                <ReadinessRing score={analytics.overallReadiness} label="Overall Readiness" size={160} />
                <p className="text-xs text-slate-300">
                  Across {analytics.totalSessions} completed practice sessions &amp; mock interviews
                </p>
                <p className="font-mono-tech text-xs text-[#d1ab56]">
                  Avg Drill Time: {Math.max(1, Math.round(analytics.avgResponseTimeSec / 60))} mins
                </p>
              </div>

              <div className="command-card p-6 lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white">
                    7-Day Practice Consistency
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

            <div className="grid gap-6 md:grid-cols-2">
              <div className="command-card p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-[#8da668]" />
                  <h2 className="font-display text-lg font-bold text-white">
                    Interview Performance Trends
                  </h2>
                </div>
                {analytics.recentInterviews.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Complete an AI Mock Interview to visualize your multi-session trend.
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
                            {iv.entryType} ({iv.mode.toUpperCase()})
                          </span>
                          <span className="font-mono-tech text-[#8da668]">
                            {iv.overallScore}%
                          </span>
                        </div>
                        <p className="mt-1 text-slate-400">{iv.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="command-card p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-white">
                  Personalized Improvement Recommendations
                </h2>
                <div className="space-y-2 text-xs">
                  <p className="font-semibold text-[#8da668]">Top Strengths:</p>
                  {analytics.strengths.map((s) => (
                    <p key={s} className="rounded-lg bg-[#090f1a] p-2.5 text-slate-200">
                      • {s}
                    </p>
                  ))}
                  <p className="pt-2 font-semibold text-[#d1ab56]">Recommended Next Focus:</p>
                  {analytics.improvements.map((im) => (
                    <p key={im} className="rounded-lg bg-[#090f1a] p-2.5 text-slate-200">
                      • {im}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
