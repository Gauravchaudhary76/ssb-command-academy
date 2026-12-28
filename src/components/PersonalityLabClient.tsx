"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart2,
  BookOpen,
  Dices,
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Star,
  Timer,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { MetricBar } from "./ReadinessCharts";
import { PERSONALITY_EXERCISES } from "@/lib/data/conference-data";
import { SpeechAnalysisMetrics, UserProfile } from "@/types/ssb";

interface LogEntry {
  id: string;
  skillArea: string;
  exerciseTitle: string;
  responseText: string;
  durationSec: number;
  selfRating: number;
  mode?: string;
  audioRecordingUrl?: string | null;
  metrics?: SpeechAnalysisMetrics | null;
  aiFeedback: { clarity?: number; fillerRisk?: string; tip?: string };
  createdAt: string;
}

const PUBLIC_SPEAKING_TOPICS = [
  { category: "Current Affairs", topic: "India's Digital Public Infrastructure & Global Diplomacy" },
  { category: "Defence & Tech", topic: "Why Cybersecurity Is the New Frontline of National Security" },
  { category: "General", topic: "How Sports Shape Resilience in High-Pressure Careers" },
  { category: "Current Affairs", topic: "Renewable Energy Transition vs. Energy Security" },
  { category: "Opinion", topic: "Consistency Beats Talent When Stakes Are High" },
];

const INTERVIEW_TRAINING_DRILLS = [
  {
    id: "it-1",
    question: "Tell me about a time you failed or missed a target and how you recovered.",
    focus: "STAR Structure (Situation → Task → Action → Result) without sounding rehearsed.",
  },
  {
    id: "it-2",
    question: "Why should we select you over equally qualified peers from your college?",
    focus: "Specific habit + concrete team contribution instead of vague adjectives.",
  },
  {
    id: "it-3",
    question: "Describe a disagreement with a mentor or senior and how you handled it.",
    focus: "Respectful reasoning, facts, and emotional maturity.",
  },
];

export function PersonalityLabClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [coachTab, setCoachTab] = useState<
    "speaking" | "public" | "daily" | "progress" | "interview_comm"
  >("speaking");

  const [selectedDaily, setSelectedDaily] = useState(PERSONALITY_EXERCISES[0]);
  const [publicTopicIdx, setPublicTopicIdx] = useState(0);
  const [challengeMin, setChallengeMin] = useState<1 | 2 | 3>(2);
  const [interviewDrillIdx, setInterviewDrillIdx] = useState(0);

  const [responseText, setResponseText] = useState("");
  const [selfRating, setSelfRating] = useState(4);
  const [timerSec, setTimerSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [listening, setListening] = useState(false);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [latestMetrics, setLatestMetrics] = useState<SpeechAnalysisMetrics | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  async function loadLogs() {
    const res = await fetch("/api/personality", { cache: "no-store" });
    const data = await res.json();
    setLogs(data.logs || []);
  }

  useEffect(() => {
    loadLogs();
    return () => {
      recRef.current?.stop?.();
    };
  }, []);

  useEffect(() => {
    if (!timerActive) return;
    const id = setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerActive]);

  async function toggleMicAndRecorder() {
    setErrorMsg("");
    if (listening) {
      recRef.current?.stop?.();
      mediaRecRef.current?.stop();
      setListening(false);
      setTimerActive(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") setAudioDataUrl(reader.result);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecRef.current = mr;
    } catch {
      setErrorMsg("Microphone permission blocked or unavailable. You can still type your response below.");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => unknown;
      webkitSpeechRecognition?: new () => unknown;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SpeechCtor) {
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
      recRef.current = speech;
    }

    setAudioDataUrl(null);
    setListening(true);
    setTimerSec(0);
    setTimerActive(true);
  }

  async function submitAnalysis(e: React.FormEvent) {
    e.preventDefault();
    if (responseText.trim().length < 10) return;
    if (listening) {
      recRef.current?.stop?.();
      mediaRecRef.current?.stop();
      setListening(false);
      setTimerActive(false);
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      const skillArea =
        coachTab === "public"
          ? `Public Speaking (${challengeMin}m)`
          : coachTab === "interview_comm"
          ? "Interview Communication"
          : coachTab === "speaking"
          ? "Speech & Fluency"
          : selectedDaily.skillArea;

      const exerciseTitle =
        coachTab === "public"
          ? PUBLIC_SPEAKING_TOPICS[publicTopicIdx].topic
          : coachTab === "interview_comm"
          ? INTERVIEW_TRAINING_DRILLS[interviewDrillIdx].question
          : coachTab === "speaking"
          ? "Free-Form Speaking & Clarity Analysis"
          : selectedDaily.title;

      const modeMap = {
        speaking: "speaking_analysis",
        public: "public_speaking",
        daily: "daily_challenge",
        interview_comm: "interview_training",
        progress: "speaking_analysis",
      } as const;

      const res = await fetch("/api/personality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillArea,
          exerciseTitle,
          responseText,
          durationSec: Math.max(15, timerSec || (coachTab === "public" ? challengeMin * 60 : 60)),
          selfRating,
          mode: modeMap[coachTab],
          audioRecordingUrl: audioDataUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setLatestMetrics(data.metrics);
      setResponseText("");
      setTimerSec(0);
      await loadLogs();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to analyze recording");
    } finally {
      setSubmitting(false);
    }
  }

  const metricLogs = logs.filter((l) => l.metrics && typeof l.metrics.wpm === "number");
  const avgWpm = metricLogs.length
    ? Math.round(metricLogs.reduce((s, l) => s + (l.metrics?.wpm || 0), 0) / metricLogs.length)
    : 0;
  const avgFillers = metricLogs.length
    ? (metricLogs.reduce((s, l) => s + (l.metrics?.fillerCount || 0), 0) / metricLogs.length).toFixed(1)
    : "0";
  const avgVocab = metricLogs.length
    ? Math.round(
        metricLogs.reduce((s, l) => s + (l.metrics?.vocabularyScore || 75), 0) / metricLogs.length
      )
    : 0;

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div>
          <span className="font-mono-tech text-xs text-[#8da668]">
            AI COMMUNICATION COACH &amp; PERSONALITY LAB
          </span>
          <h1 className="font-display text-2xl font-bold text-white">
            Speaking Analysis, Public Speaking &amp; Expression Coach
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Record your voice, inspect speaking speed (WPM), filler-word habits, grammar, and
            vocabulary clarity, and track week-over-week fluency progress.
          </p>
        </div>

        {/* 5 Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: "speaking", label: "A. Speaking Analysis", icon: Activity },
            { id: "public", label: "B. Public Speaking (1/2/3m)", icon: Mic },
            { id: "daily", label: "C. Daily Challenges", icon: BookOpen },
            { id: "interview_comm", label: "D. Interview Expression", icon: MessageCircle },
            { id: "progress", label: "E. Progress Tracker", icon: BarChart2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setCoachTab(t.id as typeof coachTab);
                  setErrorMsg("");
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  coachTab === t.id
                    ? "bg-[#6f8550] text-white"
                    : "border border-slate-800 bg-[#0d1420] text-slate-300 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {coachTab === "progress" ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="command-card p-5">
                <p className="text-xs text-slate-400">Avg Speaking Speed</p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {avgWpm > 0 ? `${avgWpm} WPM` : "—"}
                </p>
                <p className="mt-1 text-[11px] text-[#8da668]">Ideal SSB clarity: 115–145 WPM</p>
              </div>
              <div className="command-card p-5">
                <p className="text-xs text-slate-400">Avg Filler Words / Session</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#d1ab56]">{avgFillers}</p>
                <p className="mt-1 text-[11px] text-slate-400">Target: &lt; 1.5 fillers per minute</p>
              </div>
              <div className="command-card p-5">
                <p className="text-xs text-slate-400">Vocabulary &amp; Structure Score</p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {avgVocab > 0 ? `${avgVocab}%` : "—"}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Across {logs.length} logged voice/text sessions
                </p>
              </div>
            </div>

            <div className="command-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Recording Comparison &amp; Historical Progress
              </h2>
              <div className="space-y-3">
                {logs.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[#8da668]">
                        {l.skillArea} · {l.exerciseTitle}
                      </span>
                      <span className="font-mono-tech text-slate-400">
                        {new Date(l.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {l.metrics && (
                      <div className="flex flex-wrap gap-3 font-mono-tech text-[11px] text-[#d1ab56]">
                        <span>{l.metrics.wpm} WPM</span>
                        <span>Fillers: {l.metrics.fillerCount}</span>
                        <span>Clarity: {l.metrics.clarityScore}%</span>
                        <span>Vocab: {l.metrics.vocabularyScore}%</span>
                      </div>
                    )}
                    <p className="text-slate-300">{l.responseText}</p>
                    {l.audioRecordingUrl && (
                      <audio controls src={l.audioRecordingUrl} className="h-8 w-full" />
                    )}
                    {l.aiFeedback.tip && (
                      <p className="text-[11px] text-[#64a8d1]">Coach Tip: {l.aiFeedback.tip}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left selector column for daily/public/interview */}
            <div className="space-y-3 lg:col-span-4">
              {coachTab === "speaking" && (
                <div className="command-card p-5 space-y-3 text-xs">
                  <h2 className="font-display text-base font-bold text-white">
                    Live Speech Analyzer
                  </h2>
                  <p className="text-slate-300 leading-relaxed">
                    Click <strong>Record Voice</strong> and speak naturally for 30–90 seconds about
                    your day, hometown, or a recent achievement. The coach measures:
                  </p>
                  <ul className="space-y-1.5 text-slate-400">
                    <li>• Speaking speed (Words Per Minute)</li>
                    <li>• Filler words (&quot;um&quot;, &quot;like&quot;, &quot;basically&quot;, &quot;actually&quot;)</li>
                    <li>• Sentence clarity &amp; active-voice grammar</li>
                    <li>• Vocabulary richness &amp; pacing consistency</li>
                  </ul>
                </div>
              )}

              {coachTab === "public" && (
                <div className="command-card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-white">Challenge Setup</h2>
                    <button
                      type="button"
                      onClick={() =>
                        setPublicTopicIdx((i) => (i + 1) % PUBLIC_SPEAKING_TOPICS.length)
                      }
                      className="inline-flex items-center gap-1 text-xs text-[#d1ab56] hover:underline"
                    >
                      <Dices className="h-3.5 w-3.5" /> Random Topic
                    </button>
                  </div>

                  <div>
                    <p className="mb-1.5 text-xs text-slate-400">Duration Target</p>
                    <div className="grid grid-cols-3 gap-2">
                      {([1, 2, 3] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setChallengeMin(m)}
                          className={`rounded-lg border py-1.5 text-xs font-semibold ${
                            challengeMin === m
                              ? "border-[#8da668] bg-[#18261a] text-[#d5e8b6]"
                              : "border-slate-800 bg-[#090f1a] text-slate-400"
                          }`}
                        >
                          {m} Min
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5">
                    <span className="font-mono-tech text-[10px] text-[#8da668]">
                      {PUBLIC_SPEAKING_TOPICS[publicTopicIdx].category}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {PUBLIC_SPEAKING_TOPICS[publicTopicIdx].topic}
                    </p>
                  </div>
                </div>
              )}

              {coachTab === "daily" &&
                PERSONALITY_EXERCISES.map((ex) => (
                  <button
                    key={ex.id}
                    onClick={() => {
                      setSelectedDaily(ex);
                      setTimerSec(0);
                      setTimerActive(false);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      selectedDaily.id === ex.id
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

              {coachTab === "interview_comm" &&
                INTERVIEW_TRAINING_DRILLS.map((dr, idx) => (
                  <button
                    key={dr.id}
                    onClick={() => setInterviewDrillIdx(idx)}
                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                      interviewDrillIdx === idx
                        ? "border-[#8da668] bg-[#152017]"
                        : "border-slate-800 bg-[#0d1420] hover:border-slate-700"
                    }`}
                  >
                    <span className="font-mono-tech text-[10px] text-[#d1ab56]">
                      INTERVIEW DRILL 0{idx + 1}
                    </span>
                    <p className="mt-1 text-xs font-semibold text-white">{dr.question}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{dr.focus}</p>
                  </button>
                ))}
            </div>

            {/* Right recording + analysis workspace */}
            <div className="space-y-5 lg:col-span-8">
              <form onSubmit={submitAnalysis} className="command-card p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-xs text-[#8da668]">
                      {coachTab === "public"
                        ? `${challengeMin}-MINUTE PUBLIC SPEAKING`
                        : coachTab === "interview_comm"
                        ? "NATURAL STAR EXPRESSION DRILL"
                        : coachTab === "speaking"
                        ? "VOICE FLUENCY & CLARITY ANALYZER"
                        : selectedDaily.skillArea}
                    </span>
                    <h2 className="font-display text-lg font-bold text-white">
                      {coachTab === "public"
                        ? PUBLIC_SPEAKING_TOPICS[publicTopicIdx].topic
                        : coachTab === "interview_comm"
                        ? INTERVIEW_TRAINING_DRILLS[interviewDrillIdx].question
                        : coachTab === "speaking"
                        ? "Record & Analyze Your Natural Speech"
                        : selectedDaily.title}
                    </h2>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090f1a] px-2.5 py-1 font-mono-tech text-xs text-[#d1ab56]">
                    <Timer className="h-3.5 w-3.5" />
                    {Math.floor(timerSec / 60)}:{String(timerSec % 60).padStart(2, "0")}
                    {coachTab === "public" ? ` / ${challengeMin}:00` : ""}
                  </span>
                </div>

                {coachTab === "daily" && (
                  <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs text-slate-200">
                    {selectedDaily.prompt}
                  </div>
                )}

                {coachTab === "interview_comm" && (
                  <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs text-[#d1ab56]">
                    Coaching Focus: {INTERVIEW_TRAINING_DRILLS[interviewDrillIdx].focus}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={toggleMicAndRecorder}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
                      listening
                        ? "bg-red-600 text-white"
                        : "border border-[#8da668]/50 bg-[#18251a] text-[#c7dea2]"
                    }`}
                  >
                    {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    {listening ? "Stop Recording" : "Record Voice (Mic + STT)"}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    {listening ? "Listening & recording audio..." : "Record or type response below"}
                  </span>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-xs text-red-200">
                    {errorMsg}
                  </div>
                )}

                {audioDataUrl && <audio controls src={audioDataUrl} className="h-9 w-full" />}

                <textarea
                  rows={4}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Speak into your mic or type your exact spoken response for speed, filler, grammar, and vocabulary evaluation..."
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <span>Self-Confidence Rating:</span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSelfRating(n)}
                        className={`p-1 ${selfRating >= n ? "text-[#d1ab56]" : "text-slate-600"}`}
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </button>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || responseText.trim().length < 10}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7d955b] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? "Analyzing Speech..." : "Analyze & Save Recording"}
                  </button>
                </div>
              </form>

              {latestMetrics && (
                <div className="command-card border-[#8da668]/40 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-display text-lg font-bold text-white">
                      <Sparkles className="h-4 w-4 text-[#d1ab56]" />
                      AI Speech &amp; Expression Report
                    </span>
                    <span className="font-mono-tech text-sm font-bold text-[#a4be7d]">
                      {latestMetrics.overallScore}% Overall
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 text-xs">
                    <div className="rounded-xl bg-[#090f1a] p-3">
                      <span className="text-slate-400">Speaking Speed</span>
                      <p className="font-display text-lg font-bold text-white">
                        {latestMetrics.wpm} WPM
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#090f1a] p-3">
                      <span className="text-slate-400">Filler Words</span>
                      <p className="font-display text-lg font-bold text-[#d1ab56]">
                        {latestMetrics.fillerCount}{" "}
                        {latestMetrics.fillerWordsFound.length > 0
                          ? `(${latestMetrics.fillerWordsFound.join(", ")})`
                          : ""}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#090f1a] p-3">
                      <span className="text-slate-400">Word Count</span>
                      <p className="font-display text-lg font-bold text-white">
                        {latestMetrics.wordCount} words
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <MetricBar label="Sentence Clarity" value={latestMetrics.clarityScore} />
                    <MetricBar label="Vocabulary Richness" value={latestMetrics.vocabularyScore} />
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="text-slate-200">
                      <strong>Pacing &amp; Pauses:</strong> {latestMetrics.pauseConsistency}
                    </p>
                    <div>
                      <strong className="text-[#8da668]">Grammar &amp; Structure Notes:</strong>
                      {latestMetrics.grammarNotes.map((g, i) => (
                        <p key={i} className="text-slate-300">• {g}</p>
                      ))}
                    </div>
                    {latestMetrics.vocabularyHighlights.length > 0 && (
                      <p className="text-slate-300">
                        <strong className="text-[#d1ab56]">Strong Vocabulary Used:</strong>{" "}
                        {latestMetrics.vocabularyHighlights.join(", ")}
                      </p>
                    )}
                    <div>
                      <strong className="text-[#64a8d1]">Actionable Suggestions:</strong>
                      {latestMetrics.suggestions.map((s, i) => (
                        <p key={i} className="text-slate-300">• {s}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
