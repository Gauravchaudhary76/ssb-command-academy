"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  Send,
  Shield,
  Users,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { VirtualGTOSimulator } from "./VirtualGTOSimulator";
import { GTO_TASKS } from "@/lib/data/gto-data";
import { UserProfile } from "@/types/ssb";

export function GTOClient({ user, aiLabel }: { user: UserProfile; aiLabel: string }) {
  const [viewMode, setViewMode] = useState<"simulator" | "guides">("simulator");
  const [selectedId, setSelectedId] = useState(GTO_TASKS[0].id);
  const [topicIdx, setTopicIdx] = useState(0);
  const [practiceText, setPracticeText] = useState("");
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    score: number;
    structure: string;
    teamTone: string;
    followUpQuestion: string;
  } | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [speechRec, setSpeechRec] = useState<any>(null);

  const task = GTO_TASKS.find((g) => g.id === selectedId) || GTO_TASKS[0];
  const activePrompt = task.practicePrompts[topicIdx % task.practicePrompts.length];

  function toggleSpeech() {
    if (listening) {
      speechRec?.stop?.();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => unknown;
      webkitSpeechRecognition?: new () => unknown;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      alert("Speech recognition is not supported in this browser; please type your GD/Lecturette point.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new SpeechCtor() as any;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (ev: any) => {
      let txt = "";
      for (let i = 0; i < ev.results.length; i++) {
        txt += ev.results[i][0].transcript + " ";
      }
      setPracticeText(txt.trim());
    };
    rec.start();
    setSpeechRec(rec);
    setListening(true);
  }

  async function submitDiscussion() {
    if (practiceText.trim().length < 15) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/practice/gto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType: task.shortCode,
          topic: activePrompt,
          responseText: practiceText,
          durationSec: 120,
        }),
      });
      const data = await res.json();
      if (res.ok) setFeedback(data.feedback);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs text-[#8da668]">STAGE II · GTO ACADEMY</span>
            <h1 className="font-display text-2xl font-bold text-white">
              Virtual GTO Practice &amp; 9-Task Academy
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Switch between interactive multi-participant GTO simulations (GD, GPE Map, Lecturette,
              Command Task, IO) and the complete 9-task rulebook.
            </p>
          </div>
          <div className="flex rounded-xl border border-slate-800 bg-[#0d1420] p-1 text-xs">
            <button
              onClick={() => setViewMode("simulator")}
              className={`rounded-lg px-4 py-2 font-semibold transition ${
                viewMode === "simulator" ? "bg-[#6f8550] text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              Interactive GTO Simulator
            </button>
            <button
              onClick={() => setViewMode("guides")}
              className={`rounded-lg px-4 py-2 font-semibold transition ${
                viewMode === "guides" ? "bg-[#6f8550] text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              All 9 GTO Task Guides
            </button>
          </div>
        </div>

        {viewMode === "simulator" ? (
          <VirtualGTOSimulator />
        ) : (
          <>

        {/* 9 Task Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {GTO_TASKS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedId(item.id);
                setTopicIdx(0);
                setFeedback(null);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                selectedId === item.id
                  ? "bg-[#6f8550] text-white"
                  : "border border-slate-800 bg-[#0d1420] text-slate-300 hover:border-slate-700"
              }`}
            >
              <span className="font-mono-tech mr-1.5 opacity-80">{item.shortCode}</span>
              {item.name}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Detailed Task Guide */}
          <div className="command-card p-6 lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono-tech text-xs text-[#d1ab56]">
                  {task.phase} · {task.duration}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-white">{task.name}</h2>
              </div>
              <Users className="h-5 w-5 text-[#8da668]" />
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">{task.summary}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8da668]">
                  Rules &amp; Constraints
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {task.rules.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#8da668]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64a8d1]">
                  Objectives &amp; Evaluation
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {[...task.objectives, ...task.evaluationCriteria].map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64a8d1]" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-[#8da668]/30 bg-[#121c14] p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a4be7d]">
                Tactical Demonstration Example
              </h3>
              <p className="text-xs text-slate-200">
                <strong>Scenario:</strong> {task.demonstration.scenario}
              </p>
              <p className="text-xs text-[#d6e8b8]">
                <strong>Model Execution:</strong> {task.demonstration.modelAction}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Winning Strategies
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {task.strategies.map((s, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8da668]" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#e06c65]">
                  Common Mistakes
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {task.commonMistakes.map((m, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e06c65]" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Interactive AI Discussion & Scenario Practice */}
          <div className="command-card p-6 lg:col-span-5 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                AI {task.shortCode} Practice Arena
              </h2>
              {task.practicePrompts.length > 1 && (
                <button
                  onClick={() => {
                    setTopicIdx((i) => i + 1);
                    setFeedback(null);
                  }}
                  className="text-xs text-[#8da668] hover:underline"
                >
                  Next Prompt
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-1.5">
              <span className="font-mono-tech text-[10px] text-[#d1ab56]">ACTIVE SCENARIO</span>
              <p className="text-xs font-medium text-slate-100 leading-relaxed">{activePrompt}</p>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Speak aloud (Web Speech STT) or write your intervention / plan:
              </span>
              <button
                type="button"
                onClick={toggleSpeech}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  listening
                    ? "bg-red-600 text-white"
                    : "border border-[#8da668]/40 bg-[#172219] text-[#b8cf94]"
                }`}
              >
                {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {listening ? "Stop Mic" : "Speak Point"}
              </button>
            </div>

            <textarea
              rows={5}
              value={practiceText}
              onChange={(e) => setPracticeText(e.target.value)}
              placeholder="Present your structured points, time-distance logic, or command briefing..."
              className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
            />

            <button
              onClick={submitDiscussion}
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#7d955b]"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Evaluating..." : "Submit for GTO AI Feedback"}
            </button>

            {feedback && (
              <div className="rounded-xl border border-[#8da668]/40 bg-[#111a13] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">GTO Practice Score</span>
                  <span className="font-mono-tech font-bold text-[#a4be7d]">
                    {feedback.score}%
                  </span>
                </div>
                <p className="text-slate-200">
                  <strong>Structure:</strong> {feedback.structure}
                </p>
                <p className="text-slate-200">
                  <strong>Team Tone:</strong> {feedback.teamTone}
                </p>
                <p className="text-[#d1ab56]">{feedback.followUpQuestion}</p>
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
