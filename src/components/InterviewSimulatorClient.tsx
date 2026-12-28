"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  FileText,
  Mic,
  MicOff,
  Pause,
  Play,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AppShell } from "./AppShell";
import { MetricBar } from "./ReadinessCharts";
import {
  DifficultyLevel,
  EntryType,
  InterviewEvaluation,
  InterviewTurn,
  UserProfile,
} from "@/types/ssb";

interface StoredSession {
  id: string;
  mode: string;
  entryType: string;
  difficulty?: string;
  targetDurationMin?: number;
  status: string;
  durationSec: number;
  transcript: InterviewTurn[];
  evaluation: InterviewEvaluation | null;
  audioRecordingUrl?: string | null;
  createdAt: string;
}

export function InterviewSimulatorClient({
  user,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [entryType, setEntryType] = useState<EntryType>(user.entryType);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>("Intermediate");
  const [targetDurationMin, setTargetDurationMin] = useState<15 | 30 | 45>(30);
  const [mode, setMode] = useState<"text" | "voice">("voice");
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [webcamOn, setWebcamOn] = useState(false);
  const [mirrorCam, setMirrorCam] = useState(true);
  const [showPostureGuide, setShowPostureGuide] = useState(true);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [transcript, setTranscript] = useState<InterviewTurn[]>([]);
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [shouldConclude, setShouldConclude] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioDataUrl, setAudioDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [pastSessions, setPastSessions] = useState<StoredSession[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const wasSpeakingOnPauseRef = useRef(false);

  async function loadPastSessions() {
    const res = await fetch("/api/interview", { cache: "no-store" });
    const data = await res.json();
    setPastSessions(data.sessions || []);
  }

  useEffect(() => {
    loadPastSessions();
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioStreamRef.current?.getTracks().forEach((t) => t.stop());
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!sessionId || evaluation || isPaused) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [sessionId, evaluation, isPaused]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript]);

  function speakIO(text: string, force = false) {
    if ((!ttsEnabled && !force) || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    if (synth.paused) {
      synth.resume();
    }
    synth.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const preferredVoice =
      voices.find((v) => v.lang.toLowerCase() === "en-in") ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en-gb")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    if (preferredVoice) {
      utter.voice = preferredVoice;
      utter.lang = preferredVoice.lang;
    } else {
      utter.lang = "en-US";
    }
    utter.rate = 0.98;
    utter.volume = 1;
    synth.speak(utter);
  }

  useEffect(() => {
    if (webcamOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [webcamOn]);

  async function toggleWebcam() {
    if (webcamOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setWebcamOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });
      streamRef.current = stream;
      setWebcamOn(true);
    } catch {
      alert("Camera permission was blocked or no webcam was detected.");
    }
  }

  function toggleMic() {
    if (isListening) {
      recRef.current?.stop?.();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => unknown;
      webkitSpeechRecognition?: new () => unknown;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      alert("Voice speech-to-text requires Chrome/Edge Web Speech support. You can type your response seamlessly.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new SpeechCtor() as any;
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (ev: any) => {
      let full = "";
      for (let i = 0; i < ev.results.length; i++) {
        full += ev.results[i][0].transcript + " ";
      }
      setAnswerText(full.trim());
    };
    rec.onend = () => setIsListening(false);
    rec.start();
    recRef.current = rec;
    setIsListening(true);
  }

  async function toggleAudioRecorder() {
    if (isRecordingAudio) {
      audioRecorderRef.current?.stop();
      setIsRecordingAudio(false);
      return;
    }
    setErrorMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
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
      audioRecorderRef.current = mr;
      setIsRecordingAudio(true);
    } catch {
      setErrorMsg("Microphone permission unavailable. You can still type or use Chrome STT if allowed.");
    }
  }

  async function startInterview() {
    setLoading(true);
    setErrorMsg("");
    setEvaluation(null);
    setShouldConclude(false);
    setIsPaused(false);
    setAudioDataUrl(null);
    setElapsedSec(0);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          mode,
          entryType,
          difficulty,
          targetDurationMin,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to start interview");
      setSessionId(data.sessionId);
      setTranscript(data.transcript || []);
      if (data.transcript?.[0]?.text) {
        speakIO(data.transcript[0].text);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to start interview");
    } finally {
      setLoading(false);
    }
  }

  async function togglePauseInterview() {
    if (!sessionId || evaluation) return;
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);

    if (nextPaused) {
      if (isListening) {
        recRef.current?.stop?.();
        setIsListening(false);
      }
      if (audioRecorderRef.current?.state === "recording") {
        audioRecorderRef.current.pause();
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const synth = window.speechSynthesis;
        wasSpeakingOnPauseRef.current = synth.speaking || synth.pending;
        if (synth.speaking && !synth.paused) {
          synth.pause();
        }
      }
    } else {
      if (audioRecorderRef.current?.state === "paused") {
        audioRecorderRef.current.resume();
      }
      if (ttsEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
        const synth = window.speechSynthesis;
        if (synth.paused && synth.speaking) {
          synth.resume();
        } else {
          const lastIO = [...transcript].reverse().find((t) => t.role === "io");
          if (lastIO && (wasSpeakingOnPauseRef.current || !synth.speaking)) {
            speakIO(lastIO.text, true);
          }
        }
        wasSpeakingOnPauseRef.current = false;
      }
    }

    await fetch("/api/interview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: nextPaused ? "pause" : "resume",
        sessionId,
        elapsedSec,
      }),
    });
    await loadPastSessions();
  }

  async function submitAnswer(e?: React.FormEvent) {
    e?.preventDefault();
    if (!sessionId || answerText.trim().length < 2 || loading) return;
    if (isListening) toggleMic();

    setLoading(true);
    const outgoing = answerText.trim();
    setAnswerText("");
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "turn",
          sessionId,
          answerText: outgoing,
          elapsedSec,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setTranscript(data.transcript || []);
        setShouldConclude(Boolean(data.shouldConclude));
        if (data.latestIO?.text) {
          speakIO(data.latestIO.text);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function completeInterview() {
    if (!sessionId) return;
    if (isListening) toggleMic();
    if (isRecordingAudio) {
      audioRecorderRef.current?.stop();
      setIsRecordingAudio(false);
    }
    setLoading(true);
    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          sessionId,
          durationSec: elapsedSec,
          audioRecordingUrl: audioDataUrl || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setEvaluation(data.evaluation);
        setIsPaused(false);
        await loadPastSessions();
      }
    } finally {
      setLoading(false);
    }
  }

  function inspectPastSession(s: StoredSession) {
    const validEval =
      s.evaluation && typeof s.evaluation.communicationSkills === "number"
        ? s.evaluation
        : null;
    setSessionId(s.id);
    setTranscript(Array.isArray(s.transcript) ? s.transcript : []);
    setEvaluation(validEval);
    setShouldConclude(false);
    setElapsedSec(s.durationSec || 0);
    setAudioDataUrl(s.audioRecordingUrl || null);
    setIsPaused(s.status === "paused");
    if (s.difficulty === "Beginner" || s.difficulty === "Intermediate" || s.difficulty === "Advanced") {
      setDifficulty(s.difficulty);
    }
    if (s.targetDurationMin === 15 || s.targetDurationMin === 30 || s.targetDurationMin === 45) {
      setTargetDurationMin(s.targetDurationMin);
    }
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        {/* Header */}
        <div className="command-card p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="font-mono-tech text-xs text-[#d1ab56]">
              CORE FEATURE · ADAPTIVE INTERVIEWING OFFICER
            </span>
            <h1 className="font-display text-2xl font-bold text-white">
              AI SSB Personal Interview Simulator
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              PIQ-anchored adaptive conversation with real-time follow-ups, unexpected &amp;
              situational probes, voice interaction, and optional webcam presentation mirror.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={entryType}
              disabled={Boolean(sessionId && !evaluation)}
              onChange={(e) => setEntryType(e.target.value as EntryType)}
              className="rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
            >
              <option>NDA</option>
              <option>CDS</option>
              <option>AFCAT</option>
              <option>NCC Special Entry</option>
              <option>TGC / TES / Other</option>
            </select>

            <select
              value={difficulty}
              disabled={Boolean(sessionId && !evaluation)}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              title="Interview Difficulty"
            >
              <option value="Beginner">Beginner IO</option>
              <option value="Intermediate">Intermediate IO</option>
              <option value="Advanced">Advanced IO</option>
            </select>

            <select
              value={targetDurationMin}
              disabled={Boolean(sessionId && !evaluation)}
              onChange={(e) => setTargetDurationMin(Number(e.target.value) as 15 | 30 | 45)}
              className="rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-xs text-white"
              title="Session Length"
            >
              <option value={15}>15 Min Mock</option>
              <option value={30}>30 Min Mock</option>
              <option value={45}>45 Min Mock</option>
            </select>

            <div className="flex rounded-xl border border-slate-800 bg-[#090f1a] p-1 text-xs">
              <button
                onClick={() => setMode("voice")}
                className={`rounded-lg px-3 py-1 font-medium ${
                  mode === "voice" ? "bg-[#6f8550] text-white" : "text-slate-400"
                }`}
              >
                Voice + Text
              </button>
              <button
                onClick={() => setMode("text")}
                className={`rounded-lg px-3 py-1 font-medium ${
                  mode === "text" ? "bg-[#6f8550] text-white" : "text-slate-400"
                }`}
              >
                Text Only
              </button>
            </div>

            <button
              onClick={() => {
                const next = !ttsEnabled;
                setTtsEnabled(next);
                if (typeof window !== "undefined" && "speechSynthesis" in window) {
                  if (!next) {
                    window.speechSynthesis.cancel();
                  } else {
                    const lastIO = [...transcript].reverse().find((t) => t.role === "io");
                    if (lastIO && !isPaused) speakIO(lastIO.text, true);
                  }
                }
              }}
              className="rounded-xl border border-slate-700 bg-[#090f1a] p-2 text-slate-300 hover:text-white"
              title={ttsEnabled ? "Mute IO Voice" : "Enable IO Voice"}
            >
              {ttsEnabled ? <Volume2 className="h-4 w-4 text-[#8da668]" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              onClick={toggleWebcam}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium ${
                webcamOn
                  ? "border-[#8da668] bg-[#18241a] text-[#c7dea2]"
                  : "border-slate-700 bg-[#090f1a] text-slate-300"
              }`}
            >
              {webcamOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
              {webcamOn ? "Cam On" : "Cam Preview"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Main Interview Room */}
          <div className="space-y-5 lg:col-span-8">
            <div className="command-card p-5 space-y-4">
              {/* Session Control Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#090f1a] px-3 py-1.5 font-mono-tech text-xs text-[#d1ab56]">
                    <Clock className="h-3.5 w-3.5" />
                    {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, "0")} /{" "}
                    {targetDurationMin}:00
                  </span>
                  <Link href="/profile" className="text-xs text-[#8da668] hover:underline">
                    Review PIQ / AI Provider
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(!sessionId || evaluation) && (
                    <button
                      onClick={startInterview}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#6f8550] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7d955b]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {evaluation ? "Start New Mock Interview" : "Begin Mock Interview"}
                    </button>
                  )}
                  {sessionId && !evaluation && (
                    <>
                      <button
                        type="button"
                        onClick={togglePauseInterview}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#8da668]"
                      >
                        {isPaused ? <Play className="h-3.5 w-3.5 text-[#8da668]" /> : <Pause className="h-3.5 w-3.5 text-[#d1ab56]" />}
                        {isPaused ? "Resume" : "Pause"}
                      </button>
                      <button
                        type="button"
                        onClick={toggleAudioRecorder}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                          isRecordingAudio
                            ? "border-red-500/60 bg-red-950/50 text-red-200"
                            : "border-slate-700 bg-slate-900 text-slate-200 hover:border-[#8da668]"
                        }`}
                      >
                        {isRecordingAudio ? "Stop Audio Rec" : "Record Audio"}
                      </button>
                      <button
                        onClick={completeInterview}
                        disabled={loading || transcript.filter((t) => t.role === "candidate").length === 0}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#d1ab56]/50 bg-[#221d11] px-4 py-2 text-xs font-semibold text-[#e7ca83] hover:bg-[#2c2516] disabled:opacity-50"
                      >
                        <Square className="h-3.5 w-3.5" />
                        End &amp; Assess
                      </button>
                    </>
                  )}
                </div>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-xs text-red-200">
                  {errorMsg}
                </div>
              )}

              {audioDataUrl && (
                <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-3 space-y-1.5">
                  <p className="text-[11px] font-medium text-[#8da668]">
                    Recorded Interview Audio Playback
                  </p>
                  <audio controls src={audioDataUrl} className="h-8 w-full" />
                </div>
              )}

              {/* Transcript Stream */}
              <div className="max-h-[420px] min-h-[260px] space-y-3 overflow-y-auto rounded-xl border border-slate-800 bg-[#090f1a] p-4">
                {transcript.length === 0 ? (
                  <div className="flex h-56 flex-col items-center justify-center text-center text-xs text-slate-400 space-y-2">
                    <p className="font-display text-sm font-semibold text-slate-200">
                      Interview Room Ready
                    </p>
                    <p className="max-w-md">
                      Click &quot;Begin Mock Interview&quot; to meet the AI Interviewing Officer.
                      Questions adapt live to your PIQ profile and every answer you give.
                    </p>
                  </div>
                ) : (
                  transcript.map((turn) => (
                    <div
                      key={turn.id}
                      className={`rounded-xl p-3.5 text-sm ${
                        turn.role === "io"
                          ? "border border-[#8da668]/30 bg-[#121c14] text-slate-100"
                          : "ml-6 border border-slate-700 bg-[#131d2e] text-slate-100"
                      }`}
                    >
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-[11px] font-semibold text-[#d1ab56]">
                          {turn.role === "io" ? "INTERVIEWING OFFICER" : "CANDIDATE"}
                        </span>
                        <div className="flex items-center gap-2">
                          {turn.role === "io" && (
                            <button
                              type="button"
                              onClick={() => speakIO(turn.text, true)}
                              className="inline-flex items-center gap-1 rounded bg-slate-900/90 px-2 py-0.5 text-[10px] text-slate-300 hover:text-white"
                              title="Read IO question aloud"
                            >
                              <Volume2 className="h-3 w-3 text-[#8da668]" />
                              Listen
                            </button>
                          )}
                          {turn.topic && (
                            <span className="rounded bg-slate-900/90 px-2 py-0.5 text-[10px] text-[#8da668]">
                              {turn.topic}
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">{turn.text}</p>
                      {turn.followUpReason && (
                        <p className="mt-1.5 text-[11px] text-slate-400 italic">
                          Probe note: {turn.followUpReason}
                        </p>
                      )}
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>

              {shouldConclude && !evaluation && (
                <div className="rounded-xl border border-[#d1ab56]/40 bg-[#1e1a10] px-4 py-2.5 text-xs text-[#e7ca83]">
                  The Interviewing Officer has reached the closing phase. Submit a final reflection or
                  click &quot;End &amp; Generate Assessment&quot; for your full report.
                </div>
              )}

              {/* Candidate Input */}
              {sessionId && !evaluation && (
                <form onSubmit={submitAnswer} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Respond naturally with concrete examples from your life..."
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3.5 py-2.5 text-sm text-white focus:border-[#8da668] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                        isListening
                          ? "bg-red-600 text-white"
                          : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-[#8da668]"
                      }`}
                    >
                      {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                      {isListening ? "Stop Voice Capture" : "Speak Answer (STT)"}
                    </button>

                    <button
                      type="submit"
                      disabled={loading || answerText.trim().length < 2}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7d955b] disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {loading ? "IO Thinking..." : "Send Response"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Detailed Evaluation Report */}
            {evaluation && typeof evaluation.communicationSkills === "number" && (
              <div className="command-card border-[#8da668]/40 p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-tech text-xs text-[#8da668]">
                      POST-INTERVIEW DEBRIEF
                    </span>
                    <h2 className="font-display text-xl font-bold text-white">
                      8-Dimension Performance Feedback
                    </h2>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-[#d1ab56]/30 bg-[#1d180e] p-3 text-xs text-[#e7ca83]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#d1ab56]" />
                  <span>
                    {evaluation.disclaimer ||
                      "Preparation guidance only — not an official SSB assessment or recommendation prediction."}
                  </span>
                </div>

                <p className="text-sm text-slate-200">{evaluation.overallReadinessNote || ""}</p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <MetricBar label="Communication Skills" value={evaluation.communicationSkills ?? 0} />
                  <MetricBar label="Clarity of Answers" value={evaluation.clarityOfAnswers ?? 0} />
                  <MetricBar label="Confidence in Delivery" value={evaluation.confidenceInDelivery ?? 0} />
                  <MetricBar label="Logical Thinking" value={evaluation.logicalThinking ?? 0} />
                  <MetricBar label="Self-Awareness" value={evaluation.selfAwareness ?? 0} />
                  <MetricBar label="Answer Relevance" value={evaluation.answerRelevance ?? 0} />
                  <MetricBar label="Specific Examples (STAR)" value={evaluation.specificExamples ?? 0} />
                  <MetricBar label="Consistency Across Answers" value={evaluation.consistencyAcrossAnswers ?? 0} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#8da668]/30 bg-[#111b13] p-4 space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a4be7d]">
                      Observed Strengths
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {(evaluation.strengths ?? []).map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8da668]" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#d1ab56]/30 bg-[#1c170d] p-4 space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#e7ca83]">
                      Areas Requiring Improvement
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {(evaluation.areasForImprovement ?? []).map((a, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d1ab56]" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {(evaluation.contradictionFlags?.length ?? 0) > 0 && (
                  <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 space-y-1.5 text-xs text-red-200">
                    <p className="font-semibold">Consistency / Evidence Alerts:</p>
                    {(evaluation.contradictionFlags ?? []).map((c, i) => (
                      <p key={i}>• {c}</p>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-4 space-y-1.5 text-xs text-slate-300">
                  <p className="font-semibold text-white">Personalized Next Recommendations:</p>
                  {(evaluation.personalizedRecommendations ?? []).map((r, i) => (
                    <p key={i}>
                      {i + 1}. {r}
                    </p>
                  ))}
                  {(evaluation.recommendedPracticeQuestions?.length ?? 0) > 0 && (
                    <div className="pt-2 border-t border-slate-800/80 mt-2 space-y-1">
                      <p className="font-semibold text-[#d1ab56]">
                        Recommended Follow-Up Practice Questions:
                      </p>
                      {(evaluation.recommendedPracticeQuestions ?? []).map((q, idx) => (
                        <p key={idx} className="text-slate-300">
                          • {q}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Camera Frame + Past Sessions Sidebar */}
          <div className="space-y-5 lg:col-span-4 h-fit">
            {webcamOn && (
              <div className="command-card overflow-hidden p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-display text-sm font-bold text-white">
                      Candidate Posture Cam
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setMirrorCam((m) => !m)}
                      className={`rounded-md border px-2 py-0.5 transition ${
                        mirrorCam
                          ? "border-[#8da668]/50 bg-[#18241a] text-[#c7dea2]"
                          : "border-slate-700 bg-slate-900 text-slate-300"
                      }`}
                    >
                      Mirror
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPostureGuide((g) => !g)}
                      className={`rounded-md border px-2 py-0.5 transition ${
                        showPostureGuide
                          ? "border-[#d1ab56]/50 bg-[#1e1a10] text-[#e7ca83]"
                          : "border-slate-700 bg-slate-900 text-slate-300"
                      }`}
                    >
                      Guide
                    </button>
                  </div>
                </div>

                <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700/80 bg-[#05080f]">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`h-full w-full object-contain ${
                      mirrorCam ? "-scale-x-100" : ""
                    }`}
                  />
                  {showPostureGuide && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <div className="h-[34%] w-[26%] rounded-full border border-dashed border-[#8da668]/50 -mt-2" />
                      <div className="mt-1 h-[32%] w-[58%] rounded-t-[45%] border-t border-x border-dashed border-[#8da668]/40" />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-400">
                  Keep eyes level with the webcam lens and shoulders upright. Feed stays strictly
                  local in your browser.
                </p>
              </div>
            )}

            <div className="command-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#8da668]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Mock Interview Archive
                </h2>
              </div>
            <p className="text-xs text-slate-400">
              Select any past session to inspect its full transcript and 8-axis debrief.
            </p>
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {pastSessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => inspectPastSession(s)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    sessionId === s.id
                      ? "border-[#8da668] bg-[#162118]"
                      : "border-slate-800 bg-[#090f1a] hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech font-semibold text-[#d1ab56]">
                      {s.entryType} · {s.mode.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-slate-400">{s.status}</span>
                  </div>
                  <p className="mt-1 text-slate-300">
                    {s.transcript.length} turns · {Math.max(1, Math.round(s.durationSec / 60))} min
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {new Date(s.createdAt).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
