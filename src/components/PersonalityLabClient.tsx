"use client";

import React, { useEffect, useState } from "react";
import { Mic, MicOff, Send, Sparkles, Star, Timer } from "lucide-react";
import { AppShell } from "./AppShell";
import { PERSONALITY_EXERCISES } from "@/lib/data/conference-data";
import { UserProfile } from "@/types/ssb";

interface LogEntry {
  id: string;
  skillArea: string;
  exerciseTitle: string;
  responseText: string;
  durationSec: number;
  selfRating: number;
  aiFeedback: { clarity?: number; fillerRisk?: string; tip?: string };
  createdAt: string;
}

export function PersonalityLabClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [selected, setSelected] = useState(PERSONALITY_EXERCISES[0]);
  const [responseText, setResponseText] = useState("");
  const [selfRating, setSelfRating] = useState(4);
  const [timerSec, setTimerSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rec, setRec] = useState<any>(null);

  async function loadLogs() {
    const res = await fetch("/api/personality", { cache: "no-store" });
    const data = await res.json();
    setLogs(data.logs || []);
  }

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  function toggleVoice() {
    if (listening) {
      rec?.stop?.();
      setListening(false);
      setTimerActive(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => unknown;
      webkitSpeechRecognition?: new () => unknown;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      alert("Browser speech recognition unavailable; type your exercise response below.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const speech = new SpeechCtor() as any;
    speech.continuous = true;
    speech.interimResults = true;
    speech.lang = "en-IN";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    speech.onresult = (ev: any) => {
      let out = "";
      for (let i = 0; i < ev.results.length; i++) out += ev.results[i][0].transcript + " ";
      setResponseText(out.trim());
    };
    speech.start();
    setRec(speech);
    setListening(true);
    setTimerSec(0);
    setTimerActive(true);
  }

  async function submitDrill(e: React.FormEvent) {
    e.preventDefault();
    if (responseText.trim().length < 15) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/personality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillArea: selected.skillArea,
          exerciseTitle: selected.title,
          responseText,
          durationSec: timerSec || selected.targetDurationSec,
          selfRating,
        }),
      });
      if (res.ok) {
        setResponseText("");
        setTimerSec(0);
        setTimerActive(false);
        await loadLogs();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div>
          <span className="font-mono-tech text-xs text-[#8da668]">
            PERSONALITY &amp; COMMUNICATION ACADEMY
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Communication, Leadership &amp; Expression Lab
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Daily guided drills across public speaking, active listening, storytelling, GD poise,
            and decisive problem-solving.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {PERSONALITY_EXERCISES.map((ex) => (
              <button
                key={ex.id}
                onClick={() => {
                  setSelected(ex);
                  setTimerSec(0);
                  setTimerActive(false);
                }}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  selected.id === ex.id
                    ? "border-[#8da668] bg-[#152017]"
                    : "border-slate-800 bg-[#0d1420] hover:border-slate-700"
                }`}
              >
                <span className="font-mono-tech text-[10px] uppercase text-[#d1ab56]">
                  {ex.skillArea}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">{ex.title}</p>
              </button>
            ))}
          </div>

          <div className="space-y-6 lg:col-span-8">
            <form onSubmit={submitDrill} className="command-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tech text-xs text-[#8da668]">
                    {selected.skillArea}
                  </span>
                  <h2 className="font-display text-xl font-bold text-white">{selected.title}</h2>
                </div>
                <div className="flex items-center gap-2 font-mono-tech text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090f1a] px-2.5 py-1 text-[#d1ab56]">
                    <Timer className="h-3.5 w-3.5" /> {timerSec}s / {selected.targetDurationSec}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerActive((v) => !v)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-slate-300"
                  >
                    {timerActive ? "Pause" : "Timer"}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 text-sm text-slate-200 leading-relaxed">
                {selected.prompt}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Deliver aloud with voice capture or compose your drill response:
                </span>
                <button
                  type="button"
                  onClick={toggleVoice}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    listening
                      ? "bg-red-600 text-white"
                      : "border border-[#8da668]/40 bg-[#172219] text-[#b8cf94]"
                  }`}
                >
                  {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {listening ? "Stop Mic" : "Speak Drill"}
                </button>
              </div>

              <textarea
                rows={4}
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                placeholder="Write or dictate your response here..."
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <span>Self-Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSelfRating(n)}
                      className={`rounded-lg p-1 ${
                        selfRating >= n ? "text-[#d1ab56]" : "text-slate-600"
                      }`}
                    >
                      <Star className="h-4 w-4 fill-current" />
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={submitting || responseText.trim().length < 15}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7d955b] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "Logging Drill..." : "Save & Analyze Expression"}
                </button>
              </div>
            </form>

            {/* Progress Log */}
            <div className="command-card p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#d1ab56]" />
                <h3 className="font-display text-lg font-bold text-white">
                  Communication &amp; Leadership Log
                </h3>
              </div>
              <div className="space-y-3">
                {logs.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-1.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#8da668]">
                        {l.skillArea} · {l.exerciseTitle}
                      </span>
                      <span className="font-mono-tech text-[#d1ab56]">
                        Clarity {l.aiFeedback.clarity || 75}% · Filler Risk:{" "}
                        {l.aiFeedback.fillerRisk || "Low"}
                      </span>
                    </div>
                    <p className="text-slate-300">{l.responseText}</p>
                    {l.aiFeedback.tip && (
                      <p className="text-[11px] text-[#64a8d1]">Coach Tip: {l.aiFeedback.tip}</p>
                    )}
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
