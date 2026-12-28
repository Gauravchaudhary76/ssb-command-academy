"use client";

import React from "react";

export function ReadinessRing({
  score,
  label = "Prep Readiness",
  size = 136,
}: {
  score: number;
  label?: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(148,163,184,0.16)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={clamped >= 75 ? "#8da668" : clamped >= 50 ? "#d1ab56" : "#64a8d1"}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute flex flex-col items-center text-center">
        <span className="font-display text-2xl font-bold tracking-tight text-[#f2f4ef]">
          {clamped}%
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}

export function WeeklyActivityBars({
  data,
}: {
  data: Array<{ day: string; tasks: number; score: number }>;
}) {
  const maxTasks = Math.max(3, ...data.map((d) => d.tasks));

  return (
    <div className="flex h-36 items-end justify-between gap-2 pt-4">
      {data.map((item) => {
        const heightPct = Math.max(10, Math.round((item.tasks / maxTasks) * 100));
        return (
          <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-24 w-full items-end justify-center rounded-md bg-slate-900/70 p-1">
              <div
                className={`w-full max-w-[26px] rounded-sm transition-all duration-500 ${
                  item.tasks > 0 ? "bg-[#8da668]" : "bg-slate-700/50"
                }`}
                style={{ height: `${heightPct}%` }}
                title={`${item.day}: ${item.tasks} sessions`}
              />
            </div>
            <span className="font-mono-tech text-[11px] text-slate-400">{item.day}</span>
          </div>
        );
      })}
    </div>
  );
}

export function MetricBar({
  label,
  value,
  sessions,
}: {
  label: string;
  value: number;
  sessions?: number;
}) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-slate-200">{label}</span>
        <span className="font-mono-tech text-slate-400">
          {sessions !== undefined ? `${sessions} drills · ` : ""}
          <span className="text-[#d1ab56]">{pct}%</span>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#55683c] to-[#8da668] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
