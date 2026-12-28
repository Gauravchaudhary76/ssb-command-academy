"use client";

import React, { useEffect, useState } from "react";
import { Brain, Clock, Play, RotateCcw, Send, ShieldAlert } from "lucide-react";
import { AppShell } from "./AppShell";
import { SceneArtwork } from "./SceneArtwork";
import { SDT_PROMPTS, SRT_ITEMS, TAT_PROMPTS, WAT_WORDS } from "@/lib/data/psych-bank";
import { UserProfile } from "@/types/ssb";

interface PsychHistoryItem {
  id: string;
  testType: string;
  promptId: string;
  response: { prompt?: string; text?: string };
  feedback: {
    score?: number;
    clarity?: string;
    realism?: string;
    authenticityNote?: string;
    suggestion?: string;
  };
  createdAt: string;
}

export function PsychClient({ user, aiLabel }: { user: UserProfile; aiLabel: string }) {
  const [tab, setTab] = useState<"TAT" | "WAT" | "SRT" | "SDT">("TAT");
  const [history, setHistory] = useState<PsychHistoryItem[]>([]);
  const [latestFeedback, setLatestFeedback] = useState<PsychHistoryItem["feedback"] | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // TAT
  const [tatIdx, setTatIdx] = useState(0);
  const [tatTimer, setTatTimer] = useState(240);
  const [tatRunning, setTatRunning] = useState(false);
  const [tatStory, setTatStory] = useState("");

  // WAT
  const [watIdx, setWatIdx] = useState(0);
  const [watTimer, setWatTimer] = useState(15);
  const [watRunning, setWatRunning] = useState(false);
  const [watResponse, setWatResponse] = useState("");

  // SRT
  const [srtIdx, setSrtIdx] = useState(0);
  const [srtResponse, setSrtResponse] = useState("");

  // SDT
  const [sdtAnswers, setSdtAnswers] = useState<Record<string, string>>({});

  async function loadHistory(type: string) {
    const res = await fetch(`/api/practice/psych?testType=${type}`, { cache: "no-store" });
    const data = await res.json();
    setHistory(data.submissions || []);
  }

  useEffect(() => {
    loadHistory(tab);
    setLatestFeedback(null);
  }, [tab]);

  useEffect(() => {
    if (!tatRunning) return;
    const id = setInterval(() => {
      setTatTimer((t) => (t <= 1 ? (setTatRunning(false), 0) : t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [tatRunning]);

  useEffect(() => {
    if (!watRunning) return;
    const id = setInterval(() => {
      setWatTimer((t) => {
        if (t <= 1) {
          setWatIdx((idx) => (idx + 1) % WAT_WORDS.length);
          setWatResponse("");
          return 15;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [watRunning]);

  async function submitPsych(promptId: string, promptText: string, responseText: string) {
    if (responseText.trim().length < 2) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/practice/psych", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testType: tab,
          promptId,
          promptText,
          responseText,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setLatestFeedback(data.feedback);
        await loadHistory(tab);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const currentTat = TAT_PROMPTS[tatIdx];
  const currentSrt = SRT_ITEMS[srtIdx];

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs text-[#8da668]">
              STAGE II · PSYCHOLOGICAL BATTERY
            </span>
            <h1 className="font-display text-2xl font-bold text-white">
              TAT, WAT, SRT &amp; Self-Description Lab
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["TAT", "WAT", "SRT", "SDT"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  tab === t
                    ? "bg-[#6f8550] text-white"
                    : "border border-slate-800 bg-[#0d1420] text-slate-300"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0d1420] p-4 text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-[#d1ab56]">
            {tab === "TAT" && "How TAT Works: 11 Pictures + 1 Blank Card (30s view + 4m write each)"}
            {tab === "WAT" && "How WAT Works: 60 Words Back-to-Back (15 seconds per word)"}
            {tab === "SRT" && "How SRT Works: 60 Real-Life Situations in 30 Minutes (~30s each)"}
            {tab === "SDT" && "How SDT Works: 5 Honest Self-Perception Paragraphs in 15 Minutes"}
          </p>
          <p className="text-slate-400">
            {tab === "TAT" &&
              "Describe what led up to the scene, what the main character is actively doing now, and how it resolves practically."}
            {tab === "WAT" &&
              "Don't force proverbs or slogans—write the first natural, meaningful sentence reflecting how you honestly think."}
            {tab === "SRT" &&
              "Write crisp action-first steps showing safety priority, resourcefulness, and follow-through."}
            {tab === "SDT" &&
              "Write what parents, teachers, friends, and you genuinely observe—cross-checked against your PIQ for honesty."}
          </p>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#8da668]/30 bg-[#121c14] p-3.5 text-xs text-[#c7dea2]">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8da668]" />
          <span>
            <strong>Genuine Personality First:</strong> Psychologists check consistency between
            your subconscious projections and your PIQ/Interview. Avoid memorized coaching templates
            or exaggerated heroics—respond naturally and realistically.
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="command-card p-6 lg:col-span-7 space-y-4">
            {tab === "TAT" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-[11px] text-[#8da668]">
                      TAT CARD {tatIdx + 1} OF {TAT_PROMPTS.length}
                    </span>
                    <h2 className="font-display text-lg font-bold text-white">{currentTat.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090f1a] px-2.5 py-1 font-mono-tech text-xs text-[#d1ab56]">
                      <Clock className="h-3.5 w-3.5" />
                      {Math.floor(tatTimer / 60)}:{String(tatTimer % 60).padStart(2, "0")}
                    </span>
                    <button
                      onClick={() => {
                        setTatTimer(240);
                        setTatRunning(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#6f8550] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Play className="h-3.5 w-3.5" /> Start 4m
                    </button>
                    <button
                      onClick={() => {
                        setTatIdx((i) => (i + 1) % TAT_PROMPTS.length);
                        setTatStory("");
                        setTatTimer(240);
                        setTatRunning(false);
                      }}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                    >
                      Next Card
                    </button>
                  </div>
                </div>

                <SceneArtwork scene={currentTat.svgScene} />
                <p className="text-xs text-slate-400">{currentTat.guidance}</p>

                <textarea
                  rows={5}
                  value={tatStory}
                  onChange={(e) => setTatStory(e.target.value)}
                  placeholder="Write your natural story (Past → Present Action → Outcome)..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
                />

                <button
                  onClick={() => submitPsych(currentTat.id, currentTat.title, tatStory)}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Send className="h-3.5 w-3.5" />
                  {submitting ? "Evaluating..." : "Save TAT Story & Review"}
                </button>
              </>
            )}

            {tab === "WAT" && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-[11px] text-[#8da668]">
                      WORD {watIdx + 1} OF {WAT_WORDS.length}
                    </span>
                    <h2 className="font-display text-lg font-bold text-white">
                      Word Association Test (15s/word)
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg border border-slate-800 bg-[#090f1a] px-3 py-1 font-mono-tech text-sm font-bold text-[#d1ab56]">
                      {watTimer}s
                    </span>
                    <button
                      onClick={() => setWatRunning((r) => !r)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#6f8550] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {watRunning ? "Pause Clock" : "Start 15s Auto-Advance"}
                    </button>
                    <button
                      onClick={() => {
                        setWatIdx((i) => (i + 1) % WAT_WORDS.length);
                        setWatTimer(15);
                        setWatResponse("");
                      }}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                    >
                      Skip
                    </button>
                  </div>
                </div>

                <div className="flex h-36 items-center justify-center rounded-2xl border border-slate-800 bg-[#090f1a]">
                  <span className="font-display text-4xl font-bold tracking-[0.2em] text-white">
                    {WAT_WORDS[watIdx]}
                  </span>
                </div>

                <input
                  value={watResponse}
                  onChange={(e) => setWatResponse(e.target.value)}
                  placeholder="Write your first natural, meaningful sentence (5–10 words)..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-3 text-sm text-white"
                />

                <button
                  onClick={async () => {
                    await submitPsych(`wat-${watIdx}`, WAT_WORDS[watIdx], watResponse);
                    setWatIdx((i) => (i + 1) % WAT_WORDS.length);
                    setWatResponse("");
                    setWatTimer(15);
                  }}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Send className="h-3.5 w-3.5" /> Submit &amp; Next Word
                </button>
              </>
            )}

            {tab === "SRT" && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono-tech text-[11px] text-[#8da668]">
                      SRT {srtIdx + 1} OF {SRT_ITEMS.length} · {currentSrt.category}
                    </span>
                    <h2 className="font-display text-lg font-bold text-white">
                      Situation Reaction Test
                    </h2>
                  </div>
                  <button
                    onClick={() => {
                      setSrtIdx((i) => (i + 1) % SRT_ITEMS.length);
                      setSrtResponse("");
                      setLatestFeedback(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Next Situation
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 text-sm text-slate-100 leading-relaxed">
                  {currentSrt.situation}
                </div>

                <textarea
                  rows={3}
                  value={srtResponse}
                  onChange={(e) => setSrtResponse(e.target.value)}
                  placeholder="Write your practical action response in 1–2 concise sentences..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
                />

                <button
                  onClick={() => submitPsych(currentSrt.id, currentSrt.situation, srtResponse)}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Send className="h-3.5 w-3.5" /> Evaluate Action
                </button>

                {latestFeedback && (
                  <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs text-slate-300">
                    <strong className="text-[#d1ab56]">Balanced Approach Reference:</strong>{" "}
                    {currentSrt.idealApproach}
                  </div>
                )}
              </>
            )}

            {tab === "SDT" && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Self-Description Test (SDT)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Complete all 5 paragraphs in 15 minutes during real SSB. Check consistency across
                    parents, teachers, friends, and self-perception.
                  </p>
                </div>

                {SDT_PROMPTS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-white">{item.title}</h3>
                      <span className="font-mono-tech text-[10px] text-[#8da668]">
                        {item.wordTarget}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{item.prompt}</p>
                    <textarea
                      rows={3}
                      value={sdtAnswers[item.id] || ""}
                      onChange={(e) =>
                        setSdtAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-700 bg-[#070b12] px-3 py-2 text-xs text-white"
                      placeholder="Write candidly..."
                    />
                    <button
                      onClick={() =>
                        submitPsych(item.id, item.title, sdtAnswers[item.id] || "")
                      }
                      disabled={submitting}
                      className="rounded-lg bg-[#6f8550] px-3 py-1.5 text-[11px] font-semibold text-white"
                    >
                      Save &amp; Check Consistency
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Col: Feedback & History */}
          <div className="space-y-5 lg:col-span-5">
            {latestFeedback && (
              <div className="command-card border-[#8da668]/40 p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-display text-base font-bold text-white">
                    <Brain className="h-4 w-4 text-[#8da668]" /> Mentor Assessment
                  </span>
                  <span className="rounded bg-[#6f8550]/20 px-2 py-0.5 font-mono-tech text-xs text-[#a4be7d]">
                    {latestFeedback.score}%
                  </span>
                </div>
                <p className="text-xs text-slate-200">
                  <strong>Clarity:</strong> {latestFeedback.clarity}
                </p>
                <p className="text-xs text-slate-200">
                  <strong>Realism:</strong> {latestFeedback.realism}
                </p>
                <p className="text-xs text-[#d1ab56]">{latestFeedback.suggestion}</p>
                <p className="text-[11px] text-slate-400">{latestFeedback.authenticityNote}</p>
              </div>
            )}

            <div className="command-card p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                Saved {tab} Responses
              </h3>
              <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
                {history.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No saved {tab} responses yet. Complete one exercise to track progress.
                  </p>
                ) : (
                  history.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#8da668]">
                          {h.response.prompt?.slice(0, 45) || h.promptId}
                        </span>
                        <span className="font-mono-tech text-slate-500">
                          {h.feedback.score ? `${h.feedback.score}%` : ""}
                        </span>
                      </div>
                      <p className="text-slate-200 line-clamp-3">{h.response.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
