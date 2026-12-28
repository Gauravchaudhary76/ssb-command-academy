"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  Shuffle,
  Volume2,
  XCircle,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { SceneArtwork } from "./SceneArtwork";
import { PPDT_PROMPTS } from "@/lib/data/ppdt-bank";
import { OIRQuestion, UserProfile } from "@/types/ssb";

interface OIRBreakdownItem {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

interface PPDTHistoryEntry {
  id: string;
  imageTitle: string;
  action: string;
  story: string;
  narrationTranscript: string;
  feedback: {
    structureScore?: number;
    clarityScore?: number;
    relevanceScore?: number;
    narrationScore?: number;
    summary?: string;
    improvements?: string[];
  };
  createdAt: string;
}

export function Day1Client({ user, aiLabel }: { user: UserProfile; aiLabel: string }) {
  const [tab, setTab] = useState<"oir" | "ppdt">("oir");

  // OIR state
  const [difficulty, setDifficulty] = useState("All");
  const [category, setCategory] = useState("All");
  const [timedMode, setTimedMode] = useState(true);
  const [questions, setQuestions] = useState<OIRQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [oirResult, setOirResult] = useState<{
    correct: number;
    total: number;
    percentScore: number;
    breakdown: OIRBreakdownItem[];
  } | null>(null);
  const [oirSeconds, setOirSeconds] = useState(0);
  const [oirRunning, setOirRunning] = useState(false);

  // PPDT state
  const [ppdtIdx, setPpdtIdx] = useState(0);
  const [phase, setPhase] = useState<"ready" | "observe" | "write" | "narrate">("ready");
  const [phaseTimer, setPhaseTimer] = useState(30);
  const [charsCount, setCharsCount] = useState(3);
  const [heroAge, setHeroAge] = useState(23);
  const [heroSex, setHeroSex] = useState<"M" | "F" | "O">("M");
  const [heroMood, setHeroMood] = useState<"+" | "-" | "0">("+");
  const [actionText, setActionText] = useState("");
  const [storyText, setStoryText] = useState("");
  const [narrationText, setNarrationText] = useState("");
  const [gdNotes, setGdNotes] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [ppdtFeedback, setPpdtFeedback] = useState<PPDTHistoryEntry["feedback"] | null>(null);
  const [ppdtHistory, setPpdtHistory] = useState<PPDTHistoryEntry[]>([]);
  const [submittingPpdt, setSubmittingPpdt] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecRef = useRef<any>(null);

  async function loadOIR(shuffle = false, generateFresh = false) {
    const params = new URLSearchParams({
      difficulty,
      category,
      shuffle: shuffle ? "1" : "0",
      generate: generateFresh ? "1" : "0",
    });
    const res = await fetch(`/api/practice/oir?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    setQuestions(data.questions || []);
    setAnswers({});
    setOirResult(null);
    setOirSeconds(0);
    setOirRunning(true);
  }

  async function loadPPDTHistory() {
    const res = await fetch("/api/practice/ppdt", { cache: "no-store" });
    const data = await res.json();
    setPpdtHistory(data.history || []);
  }

  useEffect(() => {
    loadOIR(false);
    loadPPDTHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!oirRunning || !timedMode || oirResult) return;
    const id = setInterval(() => setOirSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [oirRunning, timedMode, oirResult]);

  useEffect(() => {
    if (phase !== "observe" && phase !== "write") return;
    const id = setInterval(() => {
      setPhaseTimer((prev) => {
        if (prev <= 1) {
          if (phase === "observe") {
            setPhase("write");
            return 240;
          }
          setPhase("narrate");
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  async function submitOIR() {
    const payload = {
      difficulty: difficulty === "All" ? "Mixed" : difficulty,
      category: category === "All" ? "Mixed" : category,
      durationSec: oirSeconds,
      answers: questions.map((q) => ({
        questionId: q.id,
        selectedIndex: answers[q.id] ?? -1,
      })),
    };
    const res = await fetch("/api/practice/oir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setOirResult(data);
      setOirRunning(false);
    }
  }

  async function startVoiceNarration() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;

      // Optional browser speech recognition for live transcript
      const win = window as unknown as {
        SpeechRecognition?: new () => unknown;
        webkitSpeechRecognition?: new () => unknown;
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechCtor) {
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
          setNarrationText(txt.trim());
        };
        rec.start();
        speechRecRef.current = rec;
      }

      setIsRecording(true);
    } catch {
      alert("Microphone permission is unavailable in this browser context; you can type your narration transcript below.");
    }
  }

  function stopVoiceNarration() {
    mediaRecorderRef.current?.stop();
    speechRecRef.current?.stop?.();
    setIsRecording(false);
  }

  async function submitPPDT() {
    const prompt = PPDT_PROMPTS[ppdtIdx];
    setSubmittingPpdt(true);
    try {
      const res = await fetch("/api/practice/ppdt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageId: prompt.id,
          imageTitle: prompt.title,
          characters: Array.from({ length: charsCount }).map((_, idx) => ({
            age: idx === 0 ? heroAge : 24 + idx * 3,
            sex: idx === 0 ? heroSex : "M",
            mood: idx === 0 ? heroMood : "0",
          })),
          action: actionText,
          story: storyText,
          narrationTranscript: narrationText,
          gdNotes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setPpdtFeedback(data.feedback);
        await loadPPDTHistory();
      }
    } finally {
      setSubmittingPpdt(false);
    }
  }

  const currentPPDT = PPDT_PROMPTS[ppdtIdx];

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs text-[#8da668]">DAY 1 · STAGE I SCREENING</span>
            <h1 className="font-display text-2xl font-bold text-white">
              OIR &amp; PPDT Screening Academy
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTab("oir")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "oir"
                  ? "bg-[#6f8550] text-white"
                  : "border border-slate-800 bg-[#0d1420] text-slate-300"
              }`}
            >
              A. OIR Reasoning Tests
            </button>
            <button
              onClick={() => setTab("ppdt")}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === "ppdt"
                  ? "bg-[#6f8550] text-white"
                  : "border border-slate-800 bg-[#0d1420] text-slate-300"
              }`}
            >
              B. PPDT &amp; Voice Narration
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0d1420] p-4 text-xs text-slate-300 space-y-1.5">
          <p className="font-semibold text-[#d1ab56]">
            {tab === "oir"
              ? "How Day 1 OIR Works (New Candidate Guide)"
              : "How Day 1 PPDT Works (New Candidate Guide)"}
          </p>
          {tab === "oir" ? (
            <p>
              You receive two timed aptitude booklets (Verbal &amp; Non-Verbal, ~15–20 mins each, no
              negative marking). High OIR accuracy puts you in a stronger Stage-I percentile bracket
              before the afternoon screening conference.
            </p>
          ) : (
            <p>
              Step 1: Watch a hazy picture for <strong>30 seconds</strong>. Step 2: Take{" "}
              <strong>1 minute</strong> to fill the Character Box (age, sex, mood) + main action,
              then <strong>4 minutes</strong> to write a realistic story. Step 3: Narrate your story
              aloud in ~1 minute, then help your group agree on one common story.
            </p>
          )}
        </div>

        {tab === "oir" && (
          <div className="space-y-6">
            <div className="command-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                >
                  <option value="All">All 5 OIR Domains</option>
                  <option value="Verbal Reasoning">Verbal Reasoning</option>
                  <option value="Non-Verbal Reasoning">Non-Verbal Reasoning</option>
                  <option value="Logical Reasoning">Logical Reasoning</option>
                  <option value="Numerical Ability">Numerical Ability</option>
                  <option value="Pattern Recognition">Pattern Recognition</option>
                </select>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#090f1a] px-3 py-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={timedMode}
                    onChange={(e) => setTimedMode(e.target.checked)}
                    className="accent-[#8da668]"
                  />
                  Timed Mode
                </label>
                <button
                  onClick={() => loadOIR(true, false)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#8da668]"
                >
                  <Shuffle className="h-3.5 w-3.5" /> Apply &amp; Shuffle
                </button>
                <button
                  onClick={() => loadOIR(true, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#d1ab56]/50 bg-[#221d11] px-3 py-2 text-xs font-semibold text-[#e7ca83] hover:bg-[#2d2515]"
                >
                  + Generate Fresh OIR Mock
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono-tech text-xs">
                {timedMode && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#090f1a] px-3 py-1.5 text-[#d1ab56]">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.floor(oirSeconds / 60)}:{String(oirSeconds % 60).padStart(2, "0")}
                  </span>
                )}
                {!oirResult && questions.length > 0 && (
                  <button
                    onClick={submitOIR}
                    className="rounded-xl bg-[#6f8550] px-4 py-2 font-sans text-xs font-semibold text-white hover:bg-[#7d955b]"
                  >
                    Submit OIR Set ({Object.keys(answers).length}/{questions.length})
                  </button>
                )}
              </div>
            </div>

            {oirResult && (
              <div className="command-card border-[#8da668]/40 bg-[#111a13] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-xs text-[#8da668]">OIR EVALUATION COMPLETE</p>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Score: {oirResult.correct}/{oirResult.total} ({oirResult.percentScore}%)
                  </h2>
                  <p className="text-xs text-slate-300">
                    Review detailed step-by-step explanations below.
                  </p>
                </div>
                <button
                  onClick={() => loadOIR(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> New Randomized Set
                </button>
              </div>
            )}

            <div className="space-y-4">
              {questions.map((q, idx) => {
                const resItem = oirResult?.breakdown.find((b) => b.questionId === q.id);
                return (
                  <div key={q.id} className="command-card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] text-[#8da668]">
                        Q{idx + 1} · {q.category} · {q.difficulty}
                      </span>
                      {resItem && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            resItem.isCorrect ? "text-[#8da668]" : "text-red-400"
                          }`}
                        >
                          {resItem.isCorrect ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          {resItem.isCorrect ? "Correct" : "Incorrect"}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-white">{q.prompt}</p>

                    {q.visualData && (
                      <div className="flex flex-wrap gap-2 rounded-lg border border-slate-800 bg-[#090f1a] p-3 font-mono-tech text-xs text-[#d1ab56]">
                        {q.visualData.map((cell, i) => (
                          <span key={i} className="rounded bg-slate-900 px-2.5 py-1 border border-slate-800">
                            {cell}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = answers[q.id] === optIdx;
                        const isRight = resItem?.correctIndex === optIdx;
                        const isWrongSelected = resItem && selected && !resItem.isCorrect;

                        return (
                          <button
                            key={optIdx}
                            disabled={Boolean(oirResult)}
                            onClick={() => setAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                              isRight
                                ? "border-[#8da668] bg-[#162418] text-white"
                                : isWrongSelected
                                ? "border-red-500/60 bg-red-950/30 text-red-200"
                                : selected
                                ? "border-[#d1ab56] bg-[#1e1a10] text-white"
                                : "border-slate-800 bg-[#090f1a] text-slate-300 hover:border-slate-700"
                            }`}
                          >
                            <span className="font-mono-tech mr-2 text-slate-500">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {resItem && (
                      <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs text-slate-300">
                        <strong className="text-[#a4be7d]">Explanation:</strong> {resItem.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "ppdt" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="command-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-[11px] text-[#8da668]">
                      PPDT STIMULUS {ppdtIdx + 1} OF {PPDT_PROMPTS.length}
                    </span>
                    <h2 className="font-display text-lg font-bold text-white">
                      {currentPPDT.title}
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setPpdtIdx((i) => (i + 1) % PPDT_PROMPTS.length);
                        setPhase("ready");
                        setPhaseTimer(30);
                        setPpdtFeedback(null);
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 hover:border-[#8da668]"
                    >
                      Next Picture
                    </button>
                    <button
                      onClick={() => {
                        setPhase("observe");
                        setPhaseTimer(30);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#6f8550] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      <Play className="h-3.5 w-3.5" /> Start 30s Observe
                    </button>
                  </div>
                </div>

                {phase === "observe" && (
                  <div className="flex items-center justify-between rounded-xl border border-[#d1ab56]/40 bg-[#1e1a10] px-4 py-2 text-xs text-[#e7ca83]">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="h-4 w-4" /> Observation Phase — study characters, age, mood &amp; context
                    </span>
                    <span className="font-mono-tech font-bold">{phaseTimer}s</span>
                  </div>
                )}

                {phase === "write" && (
                  <div className="flex items-center justify-between rounded-xl border border-[#8da668]/40 bg-[#142016] px-4 py-2 text-xs text-[#b8cf94]">
                    <span>Story Writing Phase (4:00 standard SSB timing)</span>
                    <span className="font-mono-tech font-bold">
                      {Math.floor(phaseTimer / 60)}:{String(phaseTimer % 60).padStart(2, "0")}
                    </span>
                  </div>
                )}

                {phase === "write" ? (
                  <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#090f1a] p-6 text-center text-xs text-slate-400">
                    Picture hidden during writing phase (authentic SSB simulation). Click &quot;Peek&quot; if practicing untimed.
                    <button
                      onClick={() => setPhase("ready")}
                      className="ml-2 text-[#8da668] underline"
                    >
                      Show Image
                    </button>
                  </div>
                ) : (
                  <SceneArtwork scene={currentPPDT.svgScene} hazy />
                )}

                <p className="text-xs text-slate-400">{currentPPDT.observationGuidance}</p>

                {/* Character Box + Story */}
                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Characters Seen</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={charsCount}
                      onChange={(e) => setCharsCount(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Hero Age</label>
                    <input
                      type="number"
                      min={10}
                      max={80}
                      value={heroAge}
                      onChange={(e) => setHeroAge(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Hero Sex</label>
                    <select
                      value={heroSex}
                      onChange={(e) => setHeroSex(e.target.value as "M" | "F" | "O")}
                      className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                    >
                      <option value="M">M</option>
                      <option value="F">F</option>
                      <option value="O">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">Hero Mood</label>
                    <select
                      value={heroMood}
                      onChange={(e) => setHeroMood(e.target.value as "+" | "-" | "0")}
                      className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
                    >
                      <option value="+">+ (Positive)</option>
                      <option value="0">0 (Neutral)</option>
                      <option value="-">- (Negative)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-300">Main Action Line</label>
                  <input
                    value={actionText}
                    onChange={(e) => setActionText(e.target.value)}
                    placeholder="e.g., Organizing safe bridge diversion and alerting block authorities"
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    PPDT Story (Past → Present Action → Realistic Outcome)
                  </label>
                  <textarea
                    rows={4}
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value)}
                    placeholder="Write a grounded 80-110 word story..."
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>

                {/* Voice Narration + GD */}
                <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                      <Volume2 className="h-4 w-4 text-[#d1ab56]" />
                      Part 2: 1-Minute Narration &amp; GD Practice
                    </span>
                    <button
                      type="button"
                      onClick={isRecording ? stopVoiceNarration : startVoiceNarration}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        isRecording
                          ? "bg-red-600 text-white"
                          : "border border-[#8da668]/50 bg-[#18241a] text-[#c7dea2]"
                      }`}
                    >
                      {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                      {isRecording ? "Stop Recording" : "Record Voice Narration"}
                    </button>
                  </div>

                  {audioUrl && <audio controls src={audioUrl} className="w-full h-9" />}

                  <textarea
                    rows={2}
                    value={narrationText}
                    onChange={(e) => setNarrationText(e.target.value)}
                    placeholder="Narration transcript (auto-captured via mic or typed for AI review)..."
                    className="w-full rounded-xl border border-slate-800 bg-[#070b12] px-3 py-2 text-xs text-slate-200"
                  />

                  <input
                    value={gdNotes}
                    onChange={(e) => setGdNotes(e.target.value)}
                    placeholder="GD Consensus Strategy: How will you help the group converge on a common story?"
                    className="w-full rounded-xl border border-slate-800 bg-[#070b12] px-3 py-2 text-xs text-slate-200"
                  />
                </div>

                <button
                  onClick={submitPPDT}
                  disabled={submittingPpdt}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7d955b] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submittingPpdt ? "Evaluating PPDT..." : "Save & Get AI Feedback"}
                </button>
              </div>
            </div>

            {/* Right Col: AI Feedback & History */}
            <div className="space-y-5 lg:col-span-5">
              {ppdtFeedback && (
                <div className="command-card border-[#8da668]/40 p-5 space-y-3">
                  <h3 className="font-display text-lg font-bold text-white">
                    AI PPDT Mentor Feedback
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-lg bg-[#090f1a] p-2.5">
                      <span className="text-slate-400">Structure</span>
                      <p className="font-display text-lg font-bold text-[#8da668]">
                        {ppdtFeedback.structureScore}%
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090f1a] p-2.5">
                      <span className="text-slate-400">Clarity</span>
                      <p className="font-display text-lg font-bold text-[#8da668]">
                        {ppdtFeedback.clarityScore}%
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090f1a] p-2.5">
                      <span className="text-slate-400">Relevance</span>
                      <p className="font-display text-lg font-bold text-[#d1ab56]">
                        {ppdtFeedback.relevanceScore}%
                      </p>
                    </div>
                    <div className="rounded-lg bg-[#090f1a] p-2.5">
                      <span className="text-slate-400">Narration</span>
                      <p className="font-display text-lg font-bold text-[#64a8d1]">
                        {ppdtFeedback.narrationScore}%
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{ppdtFeedback.summary}</p>
                </div>
              )}

              <div className="command-card p-5 space-y-3">
                <h3 className="font-display text-lg font-bold text-white">PPDT Practice History</h3>
                <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
                  {ppdtHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">{item.imageTitle}</span>
                        <span className="font-mono-tech text-[10px] text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[#8da668]">Action: {item.action}</p>
                      <p className="text-xs text-slate-400 line-clamp-3">{item.story}</p>
                    </div>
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
