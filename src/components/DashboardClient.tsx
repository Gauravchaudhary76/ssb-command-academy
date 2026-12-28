"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Mic,
  Newspaper,
  Target,
  TrendingUp,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { AuthGate } from "./AuthGate";
import { MetricBar, ReadinessRing, WeeklyActivityBars } from "./ReadinessCharts";
import { AnalyticsSummary } from "@/lib/analytics";
import { DefenceBriefItem } from "@/lib/data/defence-knowledge";
import { UserProfile } from "@/types/ssb";

interface DashboardPayload {
  user: UserProfile;
  analytics: AnalyticsSummary;
  aiStatus: {
    provider: string;
    model: string;
    hasExternalKey: boolean;
  };
  currentAffairs: DefenceBriefItem[];
}

export function DashboardClient() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.status === 401) {
        setUnauth(true);
        setData(null);
        return;
      }
      const json = await res.json();
      setData(json);
      setUnauth(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b12] text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#8da668] border-t-transparent" />
          <p className="font-mono-tech text-xs uppercase tracking-widest text-slate-400">
            Initializing Cadet Command...
          </p>
        </div>
      </div>
    );
  }

  if (unauth || !data) {
    return <AuthGate onAuthenticated={loadDashboard} />;
  }

  const { user, analytics, aiStatus, currentAffairs } = data;
  const aiLabel =
    aiStatus.provider === "local"
      ? "Adaptive IO Engine (Local)"
      : `${aiStatus.provider.toUpperCase()} · ${aiStatus.model}`;

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        {/* Top Hero Strip */}
        <div className="command-card p-6 tactical-tilt">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-[#8da668]/40 bg-[#172219] px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#a4be7d]">
                  {user.entryType} TRACK
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-0.5 font-mono-tech text-[11px] text-slate-300">
                  {user.targetBoard}
                </span>
                <span className="rounded-md border border-[#d1ab56]/30 bg-[#1f1a10] px-2.5 py-0.5 font-mono-tech text-[11px] text-[#e2c275]">
                  {user.prepLevel} Level
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Ready for briefing, {user.name.split(" ")[0]}
              </h1>
              <p className="text-sm text-slate-300">
                Your personalized {user.availableDays}-day preparation roadmap is active at{" "}
                <span className="font-semibold text-white">{user.dailyHours} hrs/day</span>.
                Focus today on weak-area drills and a live AI Interviewing Officer check-in.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/interview"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7d955b]"
                >
                  <Mic className="h-4 w-4" />
                  Launch AI Interview Simulator
                </Link>
                <Link
                  href="/academy/gto"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-[#8da668]"
                >
                  <Compass className="h-4 w-4 text-[#8da668]" />
                  Virtual GTO Lab
                </Link>
                <Link
                  href="/personality"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-[#64a8d1]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#64a8d1]" />
                  AI Comm Coach
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-6 rounded-2xl border border-slate-800 bg-[#090f1a] p-4 sm:px-6">
              <ReadinessRing score={analytics.overallReadiness} label="SSB Prep Index" />
              <div className="space-y-2 text-xs">
                <div>
                  <p className="text-slate-400">Study Plan Completion</p>
                  <p className="font-display text-lg font-bold text-white">
                    {analytics.planProgress.completed}/{analytics.planProgress.total} Tasks (
                    {analytics.planProgress.percent}%)
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[#e2c275]">
                  <Flame className="h-4 w-4" />
                  <span>{user.streakCount}-day active streak</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  *Practice readiness metric only; never predicts SSB selection.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="command-card command-card-interactive p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">OIR Accuracy</span>
              <Target className="h-4 w-4 text-[#8da668]" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white">
              {analytics.oirAvgScore}%
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {analytics.avgResponseTimeSec > 0
                ? `Avg ${Math.round(analytics.avgResponseTimeSec / 60)}m per drill`
                : "Take an OIR timed set"}
            </p>
          </div>

          <div className="command-card command-card-interactive p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">AI Mock Interview</span>
              <Mic className="h-4 w-4 text-[#d1ab56]" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white">
              {analytics.interviewAvgScore > 0 ? `${analytics.interviewAvgScore}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {analytics.recentInterviews.length} completed mock sessions
            </p>
          </div>

          <div className="command-card command-card-interactive p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Virtual GTO Sim</span>
              <Compass className="h-4 w-4 text-[#8da668]" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white">
              {analytics.gtoAvgScore > 0 ? `${analytics.gtoAvgScore}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {analytics.gtoSimCount} GD / GPE / Lecturette / CT sims
            </p>
          </div>

          <div className="command-card command-card-interactive p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">AI Comm Coach</span>
              <TrendingUp className="h-4 w-4 text-[#64a8d1]" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white">
              {analytics.commCoachScore > 0 ? `${analytics.commCoachScore}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {analytics.avgWpm > 0
                ? `${analytics.avgWpm} WPM · ${analytics.avgFillerCount} avg fillers`
                : `${analytics.commSessionCount} voice drills`}
            </p>
          </div>
        </div>

        {/* Main Asymmetric Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Daily Targets + Weekly Report + Strengths/Gaps */}
          <div className="space-y-6 lg:col-span-7">
            <div className="command-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Daily Preparation Targets
                  </h2>
                  <p className="text-xs text-slate-400">
                    Adaptive tasks prioritized from your weak areas &amp; {user.dailyHours}h budget
                  </p>
                </div>
                <Link
                  href="/study-plan"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8da668] hover:underline"
                >
                  Full Plan <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-3">
                {analytics.planProgress.todayTasks.length > 0 ? (
                  analytics.planProgress.todayTasks.map((task) => (
                    <Link
                      key={task.id}
                      href={task.href}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 transition hover:border-[#8da668]/40"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            task.completed ? "bg-[#8da668]" : "bg-[#d1ab56]"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-100">{task.title}</p>
                          <p className="text-xs text-slate-400">
                            Day {task.day} · {task.module} · {task.durationMin} min
                          </p>
                        </div>
                      </div>
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono-tech text-[11px] text-slate-300">
                        {task.priority}
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">
                    Generate a personalized 7, 15, or 30-day plan in the Study Plan section.
                  </p>
                )}
              </div>
            </div>

            <div className="command-card p-6">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Weekly Performance Report
                  </h2>
                  <p className="text-xs text-slate-400">
                    7-day drill consistency &amp; multi-module readiness breakdown
                  </p>
                </div>
                <Calendar className="h-4 w-4 text-slate-400" />
              </div>

              <WeeklyActivityBars data={analytics.weeklyActivity} />

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {analytics.moduleBreakdown.slice(0, 6).map((mod) => (
                  <MetricBar
                    key={mod.label}
                    label={mod.label}
                    value={mod.score}
                    sessions={mod.sessions}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 cols: Mock Interviews, Strengths/Gaps, Upcoming Tests, Current Affairs */}
          <div className="space-y-6 lg:col-span-5">
            <div className="command-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Strengths &amp; Priority Gaps
              </h2>
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8da668]">
                  Demonstrated Strengths
                </p>
                {analytics.strengths.map((s) => (
                  <div
                    key={s}
                    className="flex items-start gap-2 rounded-lg border border-[#8da668]/25 bg-[#121c14] p-2.5 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8da668]" />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#d1ab56]">
                  Areas Requiring Focus
                </p>
                {analytics.improvements.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 rounded-lg border border-[#d1ab56]/25 bg-[#1b170e] p-2.5 text-xs text-slate-200"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d1ab56]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="command-card p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">
                  Recent Mock Interviews
                </h2>
                <Link
                  href="/interview"
                  className="text-xs font-semibold text-[#8da668] hover:underline"
                >
                  New Session
                </Link>
              </div>
              {analytics.recentInterviews.length > 0 ? (
                <div className="space-y-3">
                  {analytics.recentInterviews.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-xs font-semibold text-[#d1ab56]">
                          {item.entryType} · {item.mode.toUpperCase()}
                        </span>
                        <span className="rounded bg-[#6f8550]/20 px-2 py-0.5 font-mono-tech text-xs text-[#9fb87a]">
                          {item.overallScore}% Index
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300 line-clamp-2">{item.note}</p>
                      <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {Math.max(1, Math.round(item.durationSec / 60))} mins ·{" "}
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  No completed mock interviews yet. Launch one from the AI Interview Simulator.
                </p>
              )}
            </div>

            <div className="command-card p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">
                  Upcoming Practice Tests
                </h2>
                <Link
                  href="/practice"
                  className="text-xs font-semibold text-[#8da668] hover:underline"
                >
                  Practice Hub
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                <Link
                  href="/academy/day-1"
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3 hover:border-slate-700"
                >
                  <div>
                    <p className="font-semibold text-slate-100">Stage I Timed OIR + PPDT</p>
                    <p className="text-slate-400">18 Questions · 30s Picture + Narration</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400" />
                </Link>
                <Link
                  href="/academy/psych"
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3 hover:border-slate-700"
                >
                  <div>
                    <p className="font-semibold text-slate-100">Psych Battery (TAT / WAT / SRT)</p>
                    <p className="text-slate-400">15s WAT clock · Genuine expression feedback</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-400" />
                </Link>
              </div>
            </div>

            <div className="command-card p-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">
                  Defence &amp; Current Affairs
                </h2>
                <Link
                  href="/knowledge"
                  className="text-xs font-semibold text-[#8da668] hover:underline"
                >
                  Knowledge Centre
                </Link>
              </div>
              <div className="space-y-3">
                {currentAffairs.map((brief) => (
                  <div
                    key={brief.id}
                    className="rounded-xl border border-slate-800 bg-[#090f1a] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8da668]">
                        <Newspaper className="h-3 w-3" />
                        {brief.category}
                      </span>
                      <span className="font-mono-tech text-[10px] text-slate-500">
                        {brief.publishedDate}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-100">{brief.title}</p>
                    <a
                      href={brief.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#64a8d1] hover:underline"
                    >
                      Source: {brief.sourceName}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
