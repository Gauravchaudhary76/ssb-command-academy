"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  RefreshCw,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { EntryType, PrepLevel, StudyPlan, UserProfile } from "@/types/ssb";

const WEAK_AREA_OPTIONS = [
  "OIR",
  "PPDT",
  "Psych Tests",
  "WAT Speed",
  "SRT",
  "GTO Tasks",
  "Lecturette",
  "Personal Interview",
  "Communication",
  "Defence GK",
];

export function StudyPlanClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [durationDays, setDurationDays] = useState<7 | 15 | 30>(
    user.availableDays === 7 || user.availableDays === 30 ? user.availableDays : 15
  );
  const [entryType, setEntryType] = useState<EntryType>(user.entryType);
  const [prepLevel, setPrepLevel] = useState<PrepLevel>(user.prepLevel);
  const [dailyHours, setDailyHours] = useState<number>(user.dailyHours || 2.5);
  const [weakAreas, setWeakAreas] = useState<string[]>(user.weakAreas || ["GTO Tasks", "Personal Interview"]);
  const [activeDayFilter, setActiveDayFilter] = useState<number | "ALL">("ALL");

  useEffect(() => {
    fetch("/api/study-plan", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setPlan(d.plan || null))
      .finally(() => setLoading(false));
  }, []);

  function toggleWeakArea(area: string) {
    setWeakAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationDays,
          entryType,
          prepLevel,
          dailyHours: Number(dailyHours),
          weakAreas,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPlan(data.plan);
        setActiveDayFilter("ALL");
      }
    } finally {
      setGenerating(false);
    }
  }

  async function toggleTask(taskId: string, completed: boolean) {
    if (!plan) return;
    const res = await fetch("/api/study-plan", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ planId: plan.id, taskId, completed }),
    });
    const data = await res.json();
    if (res.ok) setPlan(data.plan);
  }

  const completedCount = plan?.tasks.filter((t) => t.completed).length || 0;
  const totalCount = plan?.tasks.length || 0;
  const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const daysList = plan
    ? Array.from(new Set(plan.tasks.map((t) => t.day))).sort((a, b) => a - b)
    : [];
  const visibleTasks = plan
    ? activeDayFilter === "ALL"
      ? plan.tasks
      : plan.tasks.filter((t) => t.day === activeDayFilter)
    : [];

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Personalized Study Plan
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configure your entry, current readiness, daily study hours, and weakest areas to
            generate a 7-, 15-, or 30-day adaptive schedule.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Builder Form */}
          <form onSubmit={handleGenerate} className="command-card p-6 space-y-4 lg:col-span-4 h-fit">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-[#8da668]" />
              <h2 className="font-display text-lg font-bold text-white">Plan Parameters</h2>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Plan Duration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([7, 15, 30] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      durationDays === d
                        ? "border-[#8da668] bg-[#19261b] text-[#d5e8b6]"
                        : "border-slate-800 bg-[#090f1a] text-slate-400 hover:text-white"
                    }`}
                  >
                    {d} Days
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Entry</label>
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as EntryType)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                >
                  <option>NDA</option>
                  <option>CDS</option>
                  <option>AFCAT</option>
                  <option>NCC Special Entry</option>
                  <option>TGC / TES / Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Level</label>
                <select
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value as PrepLevel)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Daily Study Hours ({dailyHours} hrs/day)
              </label>
              <input
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full accent-[#8da668]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Weakest Preparation Areas (Auto-Prioritized)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {WEAK_AREA_OPTIONS.map((area) => {
                  const selected = weakAreas.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleWeakArea(area)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                        selected
                          ? "border-[#d1ab56]/60 bg-[#221d11] text-[#e7ca83]"
                          : "border-slate-800 bg-[#090f1a] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7d955b] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${generating ? "animate-spin" : ""}`} />
              {generating ? "Building Plan..." : "Generate Adaptive Study Plan"}
            </button>
          </form>

          {/* Plan Schedule */}
          <div className="command-card p-6 lg:col-span-8 space-y-5">
            {loading ? (
              <p className="text-sm text-slate-400">Loading active schedule...</p>
            ) : !plan ? (
              <p className="text-sm text-slate-400">
                No study plan yet. Configure your parameters on the left and generate one.
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
                  <div>
                    <p className="font-mono-tech text-xs text-[#8da668]">
                      ACTIVE {plan.durationDays}-DAY ROADMAP · {plan.entryType} ({plan.prepLevel})
                    </p>
                    <h2 className="mt-1 font-display text-xl font-bold text-white">
                      {completedCount} of {totalCount} Activities Completed ({pct}%)
                    </h2>
                  </div>
                  <div className="w-full sm:w-48">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-[#8da668] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setActiveDayFilter("ALL")}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      activeDayFilter === "ALL"
                        ? "bg-[#6f8550] text-white"
                        : "bg-slate-900 text-slate-400 hover:text-white"
                    }`}
                  >
                    All Days
                  </button>
                  {daysList.map((d) => (
                    <button
                      key={d}
                      onClick={() => setActiveDayFilter(d)}
                      className={`rounded-lg px-2.5 py-1 font-mono-tech text-xs ${
                        activeDayFilter === d
                          ? "bg-[#6f8550] text-white"
                          : "bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      D{d}
                    </button>
                  ))}
                </div>

                <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                  {visibleTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                        task.completed
                          ? "border-[#8da668]/30 bg-[#111b13]/70"
                          : "border-slate-800 bg-[#090f1a]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleTask(task.id, !task.completed)}
                          className="mt-0.5 text-slate-400 hover:text-[#8da668]"
                          aria-label={`Mark ${task.title} as ${task.completed ? "incomplete" : "complete"}`}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-[#8da668]" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              task.completed ? "line-through text-slate-400" : "text-slate-100"
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono-tech text-[#d1ab56]">Day {task.day}</span>
                            <span>·</span>
                            <span>{task.module}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {task.durationMin}m
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      </div>

                      <Link
                        href={task.href}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-[#8da668]"
                      >
                        Practice <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
