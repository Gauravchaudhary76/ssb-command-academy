"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Compass,
  Dices,
  Info,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Play,
  Send,
  Shield,
  Users,
} from "lucide-react";
import {
  COMMAND_TASK_SCENARIOS,
  GPE_SCENARIOS,
  INDIVIDUAL_OBSTACLES_LIST,
  LECTURETTE_DECK,
  VIRTUAL_GD_PEERS,
  VIRTUAL_GD_TOPICS,
} from "@/lib/data/gto-scenarios";
import { GDMessage } from "@/types/ssb";

export function VirtualGTOSimulator() {
  const [simTab, setSimTab] = useState<"gd" | "gpe" | "lecturette" | "ct" | "io">("gd");
  const [history, setHistory] = useState<
    Array<{ id: string; simType: string; title: string; score: number; createdAt: string }>
  >([]);
  const [completedObstacles, setCompletedObstacles] = useState<string[]>([]);

  // A. GD Simulator
  const [gdTopicsList, setGdTopicsList] = useState<
    Array<{ id: string; title: string; prompt: string; isLive?: boolean }>
  >(VIRTUAL_GD_TOPICS);
  const [gdTopicIdx, setGdTopicIdx] = useState(0);
  const [gdTranscript, setGdTranscript] = useState<GDMessage[]>([]);
  const [gdInput, setGdInput] = useState("");
  const [gdLoading, setGdLoading] = useState(false);
  const [gdListening, setGdListening] = useState(false);
  const [gdReport, setGdReport] = useState<{
    score: number;
    participationScore: number;
    reasoningScore: number;
    clarityScore: number;
    constructiveScore: number;
    summary: string;
    improvements: string[];
  } | null>(null);

  // B. GPE Simulator
  const [gpeIdx, setGpeIdx] = useState(0);
  const [gpePriorities, setGpePriorities] = useState("");
  const [gpePlan, setGpePlan] = useState("");
  const [gpeLoading, setGpeLoading] = useState(false);
  const [gpeResult, setGpeResult] = useState<{
    feedback: {
      score: number;
      timeManagement: string;
      prioritization: string;
      practicality: string;
      summary: string;
    };
    idealApproach: string[];
  } | null>(null);

  // C. Lecturette Simulator
  const [lectTopics, setLectTopics] = useState<string[]>(LECTURETTE_DECK.slice(0, 4));
  const [chosenLectTopic, setChosenLectTopic] = useState(LECTURETTE_DECK[0]);
  const [lectPhase, setLectPhase] = useState<"idle" | "prep" | "speak">("idle");
  const [lectSec, setLectSec] = useState(180);
  const [lectText, setLectText] = useState("");
  const [lectRecording, setLectRecording] = useState(false);
  const [lectAudioUrl, setLectAudioUrl] = useState<string | null>(null);
  const [lectFeedback, setLectFeedback] = useState<{
    score: number;
    content: string;
    structure: string;
    fluency: string;
    deliveryTip: string;
  } | null>(null);

  // D. Command Task Simulator
  const [ctIdx, setCtIdx] = useState(0);
  const [selectedResources, setSelectedResources] = useState<string[]>([
    COMMAND_TASK_SCENARIOS[0].resources[0].name,
    COMMAND_TASK_SCENARIOS[0].resources[1].name,
  ]);
  const [ctSubPlan, setCtSubPlan] = useState("");
  const [ctTwistAns, setCtTwistAns] = useState("");
  const [ctFeedback, setCtFeedback] = useState<{
    score: number;
    planning: string;
    resourceUtilization: string;
    adaptability: string;
    summary: string;
  } | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const speechRecRef = useRef<any>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  async function loadGtoHistory() {
    const res = await fetch("/api/practice/gto", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setHistory(data.history || []);
      setCompletedObstacles(data.completedObstacles || []);
      if (data.dynamicTopics?.gdTopics?.length) {
        setGdTopicsList([...data.dynamicTopics.gdTopics, ...VIRTUAL_GD_TOPICS]);
      }
      if (data.dynamicTopics?.lecturetteTopics?.length) {
        setLectTopics((prev) =>
          Array.from(new Set([...data.dynamicTopics.lecturetteTopics, ...prev])).slice(0, 4)
        );
      }
    }
  }

  useEffect(() => {
    loadGtoHistory();
  }, []);

  useEffect(() => {
    if (lectPhase === "idle") return;
    const id = setInterval(() => {
      setLectSec((s) => {
        if (s <= 1) {
          if (lectPhase === "prep") {
            setLectPhase("speak");
            return 180;
          }
          setLectPhase("idle");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [lectPhase]);

  function startSpeechCapture(onText: (t: string) => void, setFlag: (b: boolean) => void) {
    const win = window as unknown as {
      SpeechRecognition?: new () => unknown;
      webkitSpeechRecognition?: new () => unknown;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      alert("Browser speech recognition unavailable; type your response directly.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new SpeechCtor() as any;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (ev: any) => {
      let out = "";
      for (let i = 0; i < ev.results.length; i++) out += ev.results[i][0].transcript + " ";
      onText(out.trim());
    };
    rec.onend = () => setFlag(false);
    rec.start();
    speechRecRef.current = rec;
    setFlag(true);
  }

  // GD handlers
  async function sendGdTurn(e?: React.FormEvent) {
    e?.preventDefault();
    if (gdInput.trim().length < 4 || gdLoading) return;
    if (gdListening) {
      speechRecRef.current?.stop?.();
      setGdListening(false);
    }

    const userMsg: GDMessage = {
      id: `gd-u-${Date.now()}`,
      speaker: "You",
      chestNo: "Chest 01",
      stance: "Candidate",
      role: "candidate",
      text: gdInput.trim(),
      timestamp: new Date().toISOString(),
    };
    const nextTranscript = [...gdTranscript, userMsg];
    setGdTranscript(nextTranscript);
    setGdInput("");
    setGdLoading(true);
    try {
      const res = await fetch("/api/practice/gto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "gd_turn",
          topicTitle: gdTopicsList[gdTopicIdx % gdTopicsList.length].title,
          candidatePoint: userMsg.text,
          transcript: nextTranscript,
        }),
      });
      const data = await res.json();
      if (res.ok && data.peerReplies) {
        setGdTranscript((prev) => [...prev, ...data.peerReplies]);
      }
    } finally {
      setGdLoading(false);
    }
  }

  async function finishGdSession() {
    setGdLoading(true);
    try {
      const res = await fetch("/api/practice/gto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "gd_finish",
          topicTitle: gdTopicsList[gdTopicIdx % gdTopicsList.length].title,
          durationSec: 300,
          transcript: gdTranscript,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGdReport(data.feedback);
        await loadGtoHistory();
      }
    } finally {
      setGdLoading(false);
    }
  }

  // GPE handler
  async function submitGPE(e: React.FormEvent) {
    e.preventDefault();
    const scenario = GPE_SCENARIOS[gpeIdx];
    setGpeLoading(true);
    try {
      const res = await fetch("/api/practice/gto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "gpe_submit",
          scenarioId: scenario.id,
          priorities: gpePriorities,
          actionPlan: gpePlan,
          durationSec: 420,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGpeResult(data);
        await loadGtoHistory();
      }
    } finally {
      setGpeLoading(false);
    }
  }

  // Lecturette audio + speech
  async function toggleLecturetteRecording() {
    if (lectRecording) {
      mediaRecRef.current?.stop();
      speechRecRef.current?.stop?.();
      setLectRecording(false);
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
        setLectAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecRef.current = mr;
      startSpeechCapture(setLectText, () => {});
      setLectRecording(true);
      setLectPhase("speak");
      setLectSec(180);
    } catch {
      alert("Microphone access unavailable; type your Lecturette transcript below.");
    }
  }

  async function submitLecturette() {
    if (lectText.trim().length < 15) return;
    const res = await fetch("/api/practice/gto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "lecturette_submit",
        topic: chosenLectTopic,
        transcript: lectText,
        durationSec: Math.max(45, 180 - lectSec),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setLectFeedback(data.feedback);
      await loadGtoHistory();
    }
  }

  // Command Task handler
  async function submitCommandTask(e: React.FormEvent) {
    e.preventDefault();
    const scenario = COMMAND_TASK_SCENARIOS[ctIdx];
    const res = await fetch("/api/practice/gto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "command_task_submit",
        scenarioId: scenario.id,
        selectedResources,
        subordinatePlan: ctSubPlan,
        twistResponse: ctTwistAns,
        durationSec: 240,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setCtFeedback(data.feedback);
      await loadGtoHistory();
    }
  }

  async function logObstacle(name: string) {
    await fetch("/api/practice/gto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "io_toggle", obstacleName: name }),
    });
    await loadGtoHistory();
  }

  const activeGpe = GPE_SCENARIOS[gpeIdx];
  const activeCt = COMMAND_TASK_SCENARIOS[ctIdx];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2.5 rounded-xl border border-[#d1ab56]/30 bg-[#1c170d] p-3.5 text-xs text-[#e7ca83]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
        <span>
          <strong>Educational Simulation Notice:</strong> These Virtual GTO exercises train
          group reasoning, map triage, resource allocation, and command clarity—they do not
          physically replicate outdoor GTO obstacle hardware or official SSB assessments.
        </span>
      </div>

      {/* 5 Simulator Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "gd", label: "A. Group Discussion (5 AI Peers)", icon: MessageSquare },
          { id: "gpe", label: "B. GPE Interactive Map", icon: MapPin },
          { id: "lecturette", label: "C. Lecturette Studio", icon: Mic },
          { id: "ct", label: "D. Command Task Simulator", icon: Shield },
          { id: "io", label: "E. Individual Obstacles", icon: Compass },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSimTab(t.id as typeof simTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                simTab === t.id
                  ? "bg-[#6f8550] text-white"
                  : "border border-slate-800 bg-[#0d1420] text-slate-300 hover:border-slate-700"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* A. VIRTUAL GD */}
      {simTab === "gd" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="command-card p-5 lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono-tech text-[11px] text-[#8da668]">
                  VIRTUAL GD ROOM · 5 AI CANDIDATES
                </span>
                <h2 className="font-display text-lg font-bold text-white">
                  {gdTopicsList[gdTopicIdx % gdTopicsList.length].title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {gdTopicsList[gdTopicIdx % gdTopicsList.length].prompt}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setGdTopicIdx((i) => (i + 1) % gdTopicsList.length);
                    setGdTranscript([]);
                    setGdReport(null);
                  }}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
                >
                  Switch Topic
                </button>
                <button
                  onClick={finishGdSession}
                  disabled={gdTranscript.filter((m) => m.role === "candidate").length === 0 || gdLoading}
                  className="rounded-lg bg-[#d1ab56] px-3 py-1.5 text-xs font-semibold text-[#0a0f18] disabled:opacity-50"
                >
                  Finish &amp; Evaluate GD
                </button>
              </div>
            </div>

            <div className="max-h-[360px] min-h-[220px] space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-[#090f1a] p-4">
              {gdTranscript.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-12">
                  Open the Group Discussion below! Speak or type your opening 25-second argument; AI
                  peers with distinct viewpoints will challenge, agree, and build on it.
                </p>
              ) : (
                gdTranscript.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl p-3 text-xs ${
                      m.role === "candidate"
                        ? "ml-6 border border-[#8da668]/40 bg-[#142016] text-slate-100"
                        : "border border-slate-800 bg-[#0e1624] text-slate-200"
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-mono-tech font-semibold text-[#d1ab56]">
                        {m.chestNo} · {m.speaker}
                      </span>
                      <span className="text-[10px] text-slate-400">{m.stance}</span>
                    </div>
                    <p className="leading-relaxed">{m.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendGdTurn} className="space-y-2.5">
              <textarea
                rows={2}
                value={gdInput}
                onChange={(e) => setGdInput(e.target.value)}
                placeholder="Enter your GD point (acknowledge peers, add a concrete dimension)..."
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2 text-sm text-white"
              />
              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={() => {
                    if (gdListening) {
                      speechRecRef.current?.stop?.();
                      setGdListening(false);
                    } else {
                      startSpeechCapture(setGdInput, setGdListening);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    gdListening
                      ? "bg-red-600 text-white"
                      : "border border-slate-700 bg-slate-900 text-slate-200"
                  }`}
                >
                  {gdListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {gdListening ? "Stop Mic" : "Speak Point"}
                </button>
                <button
                  type="submit"
                  disabled={gdLoading || gdInput.trim().length < 4}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {gdLoading ? "Peers Responding..." : "Interject in GD"}
                </button>
              </div>
            </form>

            {gdReport && (
              <div className="rounded-xl border border-[#8da668]/40 bg-[#111a13] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-white">
                    GD Assessment Summary
                  </span>
                  <span className="font-mono-tech font-bold text-[#a4be7d]">
                    {gdReport.score}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="rounded bg-[#090f1a] p-2">Participation: {gdReport.participationScore}%</div>
                  <div className="rounded bg-[#090f1a] p-2">Reasoning: {gdReport.reasoningScore}%</div>
                  <div className="rounded bg-[#090f1a] p-2">Clarity: {gdReport.clarityScore}%</div>
                  <div className="rounded bg-[#090f1a] p-2">Constructive: {gdReport.constructiveScore}%</div>
                </div>
                <p className="text-slate-200">{gdReport.summary}</p>
                {gdReport.improvements?.map((im, i) => (
                  <p key={i} className="text-[#d1ab56]">• {im}</p>
                ))}
              </div>
            )}
          </div>

          <div className="command-card p-5 lg:col-span-4 space-y-3 h-fit">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#8da668]" />
              <h3 className="font-display text-base font-bold text-white">
                Virtual Group Members
              </h3>
            </div>
            {VIRTUAL_GD_PEERS.map((p) => (
              <div key={p.chestNo} className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-white">{p.name}</span>
                  <span className="font-mono-tech text-[#d1ab56]">{p.chestNo}</span>
                </div>
                <p className="text-[#8da668] text-[11px]">{p.persona}</p>
                <p className="mt-1 text-slate-400">{p.style}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* B. GPE INTERACTIVE MAP */}
      {simTab === "gpe" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="command-card p-5 lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-tech text-[11px] text-[#8da668]">
                  INTERACTIVE TERRAIN MODEL
                </span>
                <h2 className="font-display text-lg font-bold text-white">{activeGpe.title}</h2>
              </div>
              <button
                onClick={() => {
                  setGpeIdx((i) => (i + 1) % GPE_SCENARIOS.length);
                  setGpeResult(null);
                  setGpePriorities("");
                  setGpePlan("");
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
              >
                Next Scenario
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeGpe.briefing}</p>

            {/* Interactive SVG Tactical Map */}
            <div className="rounded-xl border border-slate-800 bg-[#080e18] p-3">
              <svg viewBox="0 0 580 300" className="w-full h-60">
                {activeGpe.mapEdges.map((edge, idx) => {
                  const from = activeGpe.mapNodes.find((n) => n.id === edge.from);
                  const to = activeGpe.mapNodes.find((n) => n.id === edge.to);
                  if (!from || !to) return null;
                  const mx = (from.x + to.x) / 2;
                  const my = (from.y + to.y) / 2;
                  return (
                    <g key={idx}>
                      <line
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="#475569"
                        strokeWidth="2.5"
                        strokeDasharray="5 4"
                      />
                      <rect x={mx - 24} y={my - 10} width="48" height="18" rx="4" fill="#0f172a" />
                      <text
                        x={mx}
                        y={my + 3}
                        textAnchor="middle"
                        fill="#d1ab56"
                        fontSize="10"
                        fontFamily="monospace"
                      >
                        {edge.distanceKm} km
                      </text>
                    </g>
                  );
                })}
                {activeGpe.mapNodes.map((node) => {
                  const fill =
                    node.kind === "hazard"
                      ? "#e06c65"
                      : node.kind === "base"
                      ? "#8da668"
                      : node.kind === "town"
                      ? "#64a8d1"
                      : "#d1ab56";
                  return (
                    <g key={node.id}>
                      <circle cx={node.x} cy={node.y} r="10" fill={fill} />
                      <text
                        x={node.x}
                        y={node.y + 24}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {activeGpe.problems.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs">
                  <p className="font-semibold text-white">{p.title}</p>
                  <p className="text-[#e06c65] text-[11px]">{p.location}</p>
                  <p className="mt-1 text-slate-400">{p.urgency}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs">
              <p className="font-semibold text-[#8da668] mb-1">Available Resources:</p>
              {activeGpe.availableResources.map((r, i) => (
                <p key={i} className="text-slate-300">• {r}</p>
              ))}
            </div>
          </div>

          <form onSubmit={submitGPE} className="command-card p-5 lg:col-span-5 space-y-4 h-fit">
            <h3 className="font-display text-lg font-bold text-white">Your GPE Action Plan</h3>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                1. Problem Prioritization Order
              </label>
              <textarea
                rows={2}
                required
                value={gpePriorities}
                onChange={(e) => setGpePriorities(e.target.value)}
                placeholder="Rank P1 to P4 with brief triage logic..."
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                2. Step-by-Step Team Split, Routes, Speeds &amp; Rendezvous Timing
              </label>
              <textarea
                rows={5}
                required
                value={gpePlan}
                onChange={(e) => setGpePlan(e.target.value)}
                placeholder="Group A (2 cadets): ... Group B (4 cadets in Jeep): ... Regroup at ..."
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={gpeLoading}
              className="w-full rounded-xl bg-[#6f8550] py-2.5 text-xs font-semibold text-white hover:bg-[#7d955b]"
            >
              {gpeLoading ? "Evaluating Plan..." : "Submit GPE Plan & Reveal Ideal Approach"}
            </button>

            {gpeResult && (
              <div className="space-y-3 rounded-xl border border-[#8da668]/40 bg-[#111a13] p-4 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-white">GPE Evaluation Score</span>
                  <span className="font-mono-tech text-[#a4be7d]">{gpeResult.feedback.score}%</span>
                </div>
                <p className="text-slate-200">
                  <strong>Time Math:</strong> {gpeResult.feedback.timeManagement}
                </p>
                <p className="text-slate-200">
                  <strong>Prioritization:</strong> {gpeResult.feedback.prioritization}
                </p>
                <p className="text-slate-200">
                  <strong>Practicality:</strong> {gpeResult.feedback.practicality}
                </p>
                <div className="border-t border-slate-800 pt-2 space-y-1">
                  <p className="font-semibold text-[#d1ab56]">Ideal Planning Approach:</p>
                  {gpeResult.idealApproach.map((step, i) => (
                    <p key={i} className="text-slate-300">• {step}</p>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      )}

      {/* C. LECTURETTE STUDIO */}
      {simTab === "lecturette" && (
        <div className="command-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono-tech text-[11px] text-[#8da668]">
                3 MIN PREP + 3 MIN SPEAK
              </span>
              <h2 className="font-display text-lg font-bold text-white">
                Lecturette Card Draw &amp; Delivery Studio
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#090f1a] px-3 py-1.5 font-mono-tech text-xs text-[#d1ab56]">
                <Clock className="h-3.5 w-3.5" />
                {lectPhase === "idle" ? "Ready" : `${lectPhase.toUpperCase()} · ${Math.floor(lectSec / 60)}:${String(lectSec % 60).padStart(2, "0")}`}
              </span>
              <button
                onClick={() => {
                  const shuffled = [...LECTURETTE_DECK].sort(() => Math.random() - 0.5).slice(0, 4);
                  setLectTopics(shuffled);
                  setChosenLectTopic(shuffled[0]);
                  setLectPhase("prep");
                  setLectSec(180);
                  setLectFeedback(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200"
              >
                <Dices className="h-3.5 w-3.5 text-[#d1ab56]" /> Draw 4 Random Topics (Start 3m Prep)
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {lectTopics.map((topic, idx) => (
              <button
                key={topic}
                onClick={() => setChosenLectTopic(topic)}
                className={`rounded-xl border p-3 text-left text-xs transition ${
                  chosenLectTopic === topic
                    ? "border-[#8da668] bg-[#162318] text-white font-semibold"
                    : "border-slate-800 bg-[#090f1a] text-slate-300"
                }`}
              >
                <span className="font-mono-tech mr-2 text-[#d1ab56]">0{idx + 1}.</span>
                {topic}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={toggleLecturetteRecording}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
                lectRecording
                  ? "bg-red-600 text-white"
                  : "bg-[#6f8550] text-white hover:bg-[#7d955b]"
              }`}
            >
              {lectRecording ? <MicOff className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {lectRecording ? "Stop Voice Recording" : "Start 3-Min Recorded Delivery"}
            </button>

            <button
              onClick={submitLecturette}
              disabled={lectText.trim().length < 15}
              className="rounded-xl border border-[#d1ab56]/50 bg-[#221d11] px-4 py-2 text-xs font-semibold text-[#e7ca83] disabled:opacity-50"
            >
              Evaluate Lecturette
            </button>
          </div>

          {lectAudioUrl && <audio controls src={lectAudioUrl} className="w-full h-9" />}

          <textarea
            rows={4}
            value={lectText}
            onChange={(e) => setLectText(e.target.value)}
            placeholder="Live speech transcript (or type your structured Lecturette delivery)..."
            className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white"
          />

          {lectFeedback && (
            <div className="rounded-xl border border-[#8da668]/40 bg-[#111a13] p-4 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-white">
                <span>Lecturette Evaluation</span>
                <span className="font-mono-tech text-[#a4be7d]">{lectFeedback.score}%</span>
              </div>
              <p className="text-slate-200"><strong>Content:</strong> {lectFeedback.content}</p>
              <p className="text-slate-200"><strong>Structure:</strong> {lectFeedback.structure}</p>
              <p className="text-slate-200"><strong>Fluency:</strong> {lectFeedback.fluency}</p>
              <p className="text-[#d1ab56]">{lectFeedback.deliveryTip}</p>
            </div>
          )}
        </div>
      )}

      {/* D. COMMAND TASK SIMULATOR */}
      {simTab === "ct" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="command-card p-5 lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">{activeCt.title}</h2>
              <button
                onClick={() => {
                  const next = (ctIdx + 1) % COMMAND_TASK_SCENARIOS.length;
                  setCtIdx(next);
                  setSelectedResources([COMMAND_TASK_SCENARIOS[next].resources[0].name]);
                  setCtFeedback(null);
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
              >
                Next Obstacle
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{activeCt.situation}</p>
            <p className="rounded-lg border border-slate-800 bg-[#090f1a] p-3 text-xs text-[#d1ab56]">
              <strong>Colour Rules:</strong> {activeCt.colourRules}
            </p>

            {/* Obstacle Schematic SVG */}
            <div className="rounded-xl border border-slate-800 bg-[#080e18] p-3">
              <svg viewBox="0 0 520 150" className="w-full h-36">
                <rect x="20" y="75" width="110" height="50" fill="#f1f5f9" rx="4" />
                <text x="75" y="104" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700">
                  START (WHITE)
                </text>
                <rect x="130" y="95" width="260" height="30" fill="#991b1b" opacity="0.65" />
                <text x="260" y="114" textAnchor="middle" fill="#fecaca" fontSize="10" fontFamily="monospace">
                  RED OUT OF BOUNDS ({activeCt.gapWidthFt} ft)
                </text>
                <rect x="240" y="68" width="40" height="27" fill="#1d4ed8" rx="3" />
                <text x="260" y="62" textAnchor="middle" fill="#93c5fd" fontSize="9">
                  Support / Anchor
                </text>
                <rect x="390" y="75" width="110" height="50" fill="#f1f5f9" rx="4" />
                <text x="445" y="104" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700">
                  FINISH (WHITE)
                </text>
              </svg>
            </div>

            <div className="rounded-xl border border-red-500/30 bg-red-950/25 p-3 text-xs text-red-200">
              {activeCt.twistEvent}
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-[#8da668]">Available Subordinates:</p>
              {activeCt.subordinates.map((s) => (
                <p key={s.id} className="text-slate-300">
                  • <strong>{s.chestNo}</strong> — {s.trait}
                </p>
              ))}
            </div>
          </div>

          <form onSubmit={submitCommandTask} className="command-card p-5 lg:col-span-6 space-y-4 h-fit">
            <h3 className="font-display text-lg font-bold text-white">Command &amp; Resource Plan</h3>

            <div>
              <p className="mb-2 text-xs text-slate-300">Select Resources to Deploy:</p>
              <div className="flex flex-wrap gap-2">
                {activeCt.resources.map((r) => {
                  const chosen = selectedResources.includes(r.name);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        setSelectedResources((prev) =>
                          prev.includes(r.name)
                            ? prev.filter((x) => x !== r.name)
                            : [...prev, r.name]
                        )
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                        chosen
                          ? "border-[#8da668] bg-[#18261a] text-[#d5e8b6]"
                          : "border-slate-800 bg-[#090f1a] text-slate-400"
                      }`}
                    >
                      {r.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Subordinate Briefing &amp; Bridge Construction Plan
              </label>
              <textarea
                rows={3}
                required
                value={ctSubPlan}
                onChange={(e) => setCtSubPlan(e.target.value)}
                placeholder="Assign exact roles by Chest Number and specify lever/cantilever support..."
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                Response to GTO Mid-Task Twist
              </label>
              <textarea
                rows={3}
                required
                value={ctTwistAns}
                onChange={(e) => setCtTwistAns(e.target.value)}
                placeholder="How do you adapt calmly when the GTO changes the obstacle?"
                className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#6f8550] py-2.5 text-xs font-semibold text-white hover:bg-[#7d955b]"
            >
              Evaluate Command Task Plan
            </button>

            {ctFeedback && (
              <div className="rounded-xl border border-[#8da668]/40 bg-[#111a13] p-4 space-y-2 text-xs">
                <div className="flex justify-between font-bold text-white">
                  <span>Command Evaluation</span>
                  <span className="font-mono-tech text-[#a4be7d]">{ctFeedback.score}%</span>
                </div>
                <p className="text-slate-200"><strong>Planning:</strong> {ctFeedback.planning}</p>
                <p className="text-slate-200"><strong>Resources:</strong> {ctFeedback.resourceUtilization}</p>
                <p className="text-slate-200"><strong>Adaptability:</strong> {ctFeedback.adaptability}</p>
                <p className="text-[#d1ab56]">{ctFeedback.summary}</p>
              </div>
            )}
          </form>
        </div>
      )}

      {/* E. INDIVIDUAL OBSTACLES PREP */}
      {simTab === "io" && (
        <div className="command-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Individual Obstacles (1–10) Physical Conditioning &amp; Technique Tracker
              </h2>
              <p className="text-xs text-slate-400">
                Complete real-world agility/conditioning drills for each obstacle and log your
                readiness ({new Set(completedObstacles).size}/10 logged).
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {INDIVIDUAL_OBSTACLES_LIST.map((ob) => {
              const done = completedObstacles.includes(ob.name);
              return (
                <div
                  key={ob.num}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-xs ${
                    done
                      ? "border-[#8da668]/40 bg-[#121d14]"
                      : "border-slate-800 bg-[#090f1a]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech font-bold text-[#d1ab56]">
                        #{ob.num} ({ob.points} pts)
                      </span>
                      <span className="font-semibold text-white">{ob.name}</span>
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                        {ob.category}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{ob.guidance}</p>
                  </div>
                  <button
                    onClick={() => logObstacle(ob.name)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                      done
                        ? "bg-[#6f8550] text-white"
                        : "border border-slate-700 bg-slate-900 text-slate-300 hover:border-[#8da668]"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {done ? "Practiced" : "Mark Done"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Simulation History */}
      {history.length > 0 && (
        <div className="command-card p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-white">
            Virtual GTO Simulation History
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 6).map((h) => (
              <div
                key={h.id}
                className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs space-y-1"
              >
                <div className="flex justify-between">
                  <span className="font-mono-tech text-[#8da668]">{h.simType}</span>
                  <span className="font-mono-tech text-[#d1ab56]">{h.score}%</span>
                </div>
                <p className="font-medium text-white truncate">{h.title}</p>
                <p className="text-[10px] text-slate-500">
                  {new Date(h.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
