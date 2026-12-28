"use client";

import React, { useState } from "react";
import { ShieldCheck, ArrowRight, Lock, Sparkles, Mic, Compass, BarChart3 } from "lucide-react";

export function AuthGate({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [entryType, setEntryType] = useState("CDS");
  const [prepLevel, setPrepLevel] = useState("Intermediate");
  const [targetBoard, setTargetBoard] = useState("21 SSB Bhopal");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDemo() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "demo" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Demo login failed");
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload =
        mode === "login"
          ? { action: "login", email, password }
          : { action: "register", name, email, password, entryType, prepLevel, targetBoard };

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-[#f2f4ef] tactical-grid flex items-center justify-center p-4 lg:p-8">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-12 items-center">
        {/* Left Hero Briefing */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#8da668]/40 bg-[#141f18] px-3.5 py-1.5 text-xs font-medium text-[#b8cf94]">
            <ShieldCheck className="h-4 w-4" />
            NDA · CDS · AFCAT · NCC Special Entry
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl leading-tight">
            Vanguard SSB — Personal Defence Selection Academy
          </h1>

          <p className="max-w-2xl text-base text-slate-300 leading-relaxed">
            Train across the complete 5-day SSB selection framework with timed Stage-I screening,
            authentic Psychological battery drills, all 9 GTO tasks, and an adaptive AI Interviewing
            Officer simulator anchored on your own PIQ.
          </p>

          <div className="grid gap-4 sm:grid-cols-3 pt-2">
            <div className="command-card p-4">
              <Compass className="h-5 w-5 text-[#8da668]" />
              <p className="mt-2.5 text-sm font-semibold text-white">5-Day SSB Academy</p>
              <p className="mt-1 text-xs text-slate-400">
                OIR, PPDT voice narration, TAT, WAT, SRT, SDT, GTO &amp; Conference prep.
              </p>
            </div>
            <div className="command-card p-4">
              <Mic className="h-5 w-5 text-[#d1ab56]" />
              <p className="mt-2.5 text-sm font-semibold text-white">Adaptive IO Simulator</p>
              <p className="mt-1 text-xs text-slate-400">
                Voice &amp; text interviews with live PIQ follow-ups and 8-axis feedback.
              </p>
            </div>
            <div className="command-card p-4">
              <BarChart3 className="h-5 w-5 text-[#64a8d1]" />
              <p className="mt-2.5 text-sm font-semibold text-white">Readiness Telemetry</p>
              <p className="mt-1 text-xs text-slate-400">
                7/15/30-day adaptive plans, streaks, and honest improvement tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="lg:col-span-5">
          <div className="command-card p-6 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  {mode === "login" ? "Cadet Sign In" : "Create Cadet Profile"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Database-backed progress, PIQ &amp; interview archive
                </p>
              </div>
              <Lock className="h-5 w-5 text-slate-500" />
            </div>

            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#8da668]/50 bg-[#1a281c] px-4 py-3 text-sm font-semibold text-[#d9ebc0] transition hover:bg-[#223524] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4 text-[#d1ab56]" />
              Continue as Demo Cadet (CDS · Arjun Deshmukh)
            </button>

            <div className="relative mb-5 flex items-center">
              <div className="flex-grow border-t border-slate-800" />
              <span className="mx-3 text-[11px] uppercase tracking-wider text-slate-500">
                or use credentials
              </span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-900/90 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "login" ? "bg-[#1e293b] text-white" : "text-slate-400"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === "register" ? "bg-[#1e293b] text-white" : "text-slate-400"
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g.,Vikram Rathore"
                      className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8da668] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Entry
                      </label>
                      <select
                        value={entryType}
                        onChange={(e) => setEntryType(e.target.value)}
                        className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3 py-2.5 text-sm text-white focus:border-[#8da668] focus:outline-none"
                      >
                        <option>NDA</option>
                        <option>CDS</option>
                        <option>AFCAT</option>
                        <option>NCC Special Entry</option>
                        <option>TGC / TES / Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-300">
                        Level
                      </label>
                      <select
                        value={prepLevel}
                        onChange={(e) => setPrepLevel(e.target.value)}
                        className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3 py-2.5 text-sm text-white focus:border-[#8da668] focus:outline-none"
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Target Selection Board
                    </label>
                    <input
                      type="text"
                      value={targetBoard}
                      onChange={(e) => setTargetBoard(e.target.value)}
                      className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3.5 py-2.5 text-sm text-white focus:border-[#8da668] focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cadet@ssbacademy.in"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8da668] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-700/80 bg-[#080d16] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8da668] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-xs text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7d955b] disabled:opacity-60"
              >
                {loading
                  ? "Authenticating..."
                  : mode === "login"
                  ? "Sign In to Academy"
                  : "Create Cadet Account"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
