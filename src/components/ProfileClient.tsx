"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Bookmark,
  Cpu,
  FileText,
  KeyRound,
  Plus,
  Save,
  Shield,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AppShell } from "./AppShell";
import {
  AIProviderType,
  EntryType,
  PIQProfile,
  PrepLevel,
  UserProfile,
} from "@/types/ssb";

interface GeneratedQuestion {
  category: string;
  question: string;
  intent: string;
}

export function ProfileClient({
  user: initialUser,
  aiLabel,
}: {
  user: UserProfile;
  aiLabel: string;
}) {
  const [tab, setTab] = useState<"piq" | "account" | "ai" | "history">("piq");
  const [user, setUser] = useState(initialUser);
  const [piq, setPiq] = useState<PIQProfile | null>(null);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [savedQuestions, setSavedQuestions] = useState<
    Array<{ id: string; category: string; question: string; notes: string; created_at: string }>
  >([]);
  const [historyData, setHistoryData] = useState<{
    interviews: Array<Record<string, unknown>>;
    attempts: Array<Record<string, unknown>>;
  }>({ interviews: [], attempts: [] });

  // Account & AI state
  const [name, setName] = useState(initialUser.name);
  const [entryType, setEntryType] = useState<EntryType>(initialUser.entryType);
  const [prepLevel, setPrepLevel] = useState<PrepLevel>(initialUser.prepLevel);
  const [targetBoard, setTargetBoard] = useState(initialUser.targetBoard);
  const [privacyShare, setPrivacyShare] = useState(initialUser.privacyShareAnalytics);

  const [provider, setProvider] = useState<AIProviderType>("local");
  const [model, setModel] = useState("adaptive-io-v2");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);
  const [maskedKey, setMaskedKey] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [webcamEnabled, setWebcamEnabled] = useState(false);

  const [newQCat, setNewQCat] = useState("Personal Interview");
  const [newQText, setNewQText] = useState("");
  const [newQNotes, setNewQNotes] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    const [piqRes, profRes] = await Promise.all([
      fetch("/api/piq", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/profile", { cache: "no-store" }).then((r) => r.json()),
    ]);
    if (piqRes.piq) setPiq(piqRes.piq);
    if (piqRes.questions) setQuestions(piqRes.questions);
    if (profRes.aiSettings) {
      setProvider(profRes.aiSettings.provider);
      setModel(profRes.aiSettings.model);
      setHasApiKey(profRes.aiSettings.hasApiKey);
      setMaskedKey(profRes.aiSettings.maskedKey);
      setVoiceEnabled(profRes.aiSettings.voiceEnabled);
      setWebcamEnabled(profRes.aiSettings.webcamEnabled);
    }
    if (profRes.savedQuestions) setSavedQuestions(profRes.savedQuestions);
    setHistoryData({
      interviews: profRes.interviews || [],
      attempts: profRes.attempts || [],
    });
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function savePIQ(e: React.FormEvent) {
    e.preventDefault();
    if (!piq) return;
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/piq", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(piq),
      });
      const data = await res.json();
      if (res.ok) {
        setPiq(data.piq);
        setQuestions(data.questions || []);
        setStatusMsg("PIQ saved and tailored interview questions refreshed.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveAccountAndAI(clearKey = false) {
    setSaving(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          entryType,
          prepLevel,
          targetBoard,
          privacyShareAnalytics: privacyShare,
          aiSettings: {
            provider,
            model,
            apiKey: apiKeyInput || undefined,
            clearApiKey: clearKey,
            voiceEnabled,
            webcamEnabled,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setApiKeyInput("");
        await loadAll();
        setStatusMsg(
          clearKey
            ? "Stored API key removed."
            : "Profile, privacy, and server-side AI configuration saved."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function addSavedQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newQText.trim()) return;
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: newQCat,
        question: newQText,
        notes: newQNotes,
      }),
    });
    if (res.ok) {
      setNewQText("");
      setNewQNotes("");
      await loadAll();
    }
  }

  async function deleteSavedQuestion(id: string) {
    await fetch(`/api/profile?questionId=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
  }

  return (
    <AppShell user={user} aiProviderLabel={aiLabel}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              PIQ Dossier, Profile &amp; AI Configuration
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Your Personal Information Questionnaire directly drives adaptive IO questioning and
              follow-up probes.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[#d1ab56]/30 bg-[#1e1a10] px-3.5 py-2 text-xs text-[#e2c275]">
            <Award className="h-4 w-4" />
            <span>{user.streakCount}-Day Preparation Streak</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: "piq", label: "PIQ Form & Generated Questions", icon: FileText },
            { id: "account", label: "Candidate & Privacy Settings", icon: Shield },
            { id: "ai", label: "AI Provider & Voice/Cam Config", icon: Cpu },
            { id: "history", label: "Saved Questions & History", icon: Bookmark },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id as typeof tab);
                  setStatusMsg("");
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === t.id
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

        {statusMsg && (
          <div className="rounded-xl border border-[#8da668]/40 bg-[#152017] px-4 py-2.5 text-xs text-[#c7dea2]">
            {statusMsg}
          </div>
        )}

        {tab === "piq" && piq && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={savePIQ} className="command-card p-6 space-y-4 lg:col-span-7">
              <h2 className="font-display text-lg font-bold text-white">
                Personal Information Questionnaire (PIQ)
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Full Name</label>
                  <input
                    value={piq.fullName}
                    onChange={(e) => setPiq({ ...piq, fullName: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Home State &amp; District</label>
                  <input
                    value={piq.stateDistrict}
                    onChange={(e) => setPiq({ ...piq, stateDistrict: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Father&apos;s Occupation</label>
                  <input
                    value={piq.fatherOccupation}
                    onChange={(e) => setPiq({ ...piq, fatherOccupation: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Mother&apos;s Occupation</label>
                  <input
                    value={piq.motherOccupation}
                    onChange={(e) => setPiq({ ...piq, motherOccupation: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Hobbies &amp; Interests</label>
                  <input
                    value={piq.hobbies}
                    onChange={(e) => setPiq({ ...piq, hobbies: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Sports &amp; Games</label>
                  <input
                    value={piq.sports}
                    onChange={(e) => setPiq({ ...piq, sports: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  NCC / Leadership Roles &amp; Positions of Responsibility
                </label>
                <input
                  value={piq.leadershipRoles}
                  onChange={(e) => setPiq({ ...piq, leadershipRoles: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Genuine Strengths</label>
                  <textarea
                    rows={2}
                    value={piq.strengths}
                    onChange={(e) => setPiq({ ...piq, strengths: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Real Weaknesses (Working On)</label>
                  <textarea
                    rows={2}
                    value={piq.weaknesses}
                    onChange={(e) => setPiq({ ...piq, weaknesses: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Why Armed Forces? (Authentic Motivation)
                </label>
                <textarea
                  rows={2}
                  value={piq.whyArmedForces}
                  onChange={(e) => setPiq({ ...piq, whyArmedForces: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Typical Daily Routine</label>
                <input
                  value={piq.dailyRoutine}
                  onChange={(e) => setPiq({ ...piq, dailyRoutine: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7d955b] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving & Generating..." : "Save PIQ & Refresh Questions"}
              </button>
            </form>

            <div className="command-card p-6 lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#d1ab56]" />
                <h2 className="font-display text-lg font-bold text-white">
                  PIQ-Derived Interview Probes
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Generated directly from your background above—click Save Question to bookmark any
                probe for revision.
              </p>

              <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                {questions.map((q, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[11px] font-semibold text-[#8da668]">
                        {q.category}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/profile", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              category: q.category,
                              question: q.question,
                              notes: q.intent,
                            }),
                          });
                          await loadAll();
                          setStatusMsg("Question saved to your revision bank.");
                        }}
                        className="text-[11px] text-[#d1ab56] hover:underline"
                      >
                        + Save
                      </button>
                    </div>
                    <p className="text-xs font-medium text-slate-100 leading-relaxed">
                      {q.question}
                    </p>
                    <p className="text-[11px] text-slate-500">IO Intent: {q.intent}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "account" && (
          <div className="command-card max-w-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Candidate Preferences &amp; Privacy Controls
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Display Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Target Board</label>
                <input
                  value={targetBoard}
                  onChange={(e) => setTargetBoard(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Preferred Entry</label>
                <select
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as EntryType)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                >
                  <option>NDA</option>
                  <option>CDS</option>
                  <option>AFCAT</option>
                  <option>NCC Special Entry</option>
                  <option>TGC / TES / Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Preparation Level</label>
                <select
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value as PrepLevel)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#090f1a] p-3.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={privacyShare}
                onChange={(e) => setPrivacyShare(e.target.checked)}
                className="h-4 w-4 accent-[#8da668]"
              />
              <span>
                Keep interview transcripts &amp; psych logs strictly private on my local academy
                database (unchecked = zero anonymized telemetry export).
              </span>
            </label>

            <button
              type="button"
              onClick={() => saveAccountAndAI(false)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7d955b]"
            >
              <Save className="h-4 w-4" />
              Save Account &amp; Privacy
            </button>
          </div>
        )}

        {tab === "ai" && (
          <div className="command-card max-w-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#d1ab56]" />
              <h2 className="font-display text-lg font-bold text-white">
                Modular AI Provider &amp; Security Settings
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              API keys are encrypted server-side using AES-256-GCM and never sent back to browser
              JavaScript. Without an external key, the built-in Adaptive IO Engine runs locally.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">AI Provider</label>
                <select
                  value={provider}
                  onChange={(e) => {
                    const next = e.target.value as AIProviderType;
                    setProvider(next);
                    if (next === "gemini") setModel("gemini-2.5-flash");
                    else if (next === "openai") setModel("gpt-4o-mini");
                    else if (next === "anthropic") setModel("claude-sonnet-4-20250514");
                    else setModel("adaptive-io-v2");
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                >
                  <option value="local">Built-in Adaptive IO Engine (No Key Needed)</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic Claude</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Model Identifier</label>
                <input
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            {provider !== "local" && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Server-Encrypted API Key{" "}
                  {hasApiKey ? `(Currently stored: ${maskedKey})` : "(Optional if set in .env)"}
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={hasApiKey ? "Enter new key to replace" : "Paste provider API key"}
                    className="flex-1 rounded-xl border border-slate-700 bg-[#090f1a] px-3 py-2 text-sm text-white"
                  />
                  {hasApiKey && (
                    <button
                      type="button"
                      onClick={() => saveAccountAndAI(true)}
                      className="rounded-xl border border-red-500/40 px-3 py-2 text-xs text-red-300 hover:bg-red-950/30"
                    >
                      Remove Key
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={voiceEnabled}
                  onChange={(e) => setVoiceEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#8da668]"
                />
                Enable Voice STT/TTS in Interview Simulator
              </label>
              <label className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={webcamEnabled}
                  onChange={(e) => setWebcamEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#8da668]"
                />
                Enable Optional Webcam Presentation Preview
              </label>
            </div>

            <button
              type="button"
              onClick={() => saveAccountAndAI(false)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6f8550] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7d955b]"
            >
              <Save className="h-4 w-4" />
              Save AI Configuration
            </button>
          </div>
        )}

        {tab === "history" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="command-card p-6 lg:col-span-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">Saved Interview Questions</h2>
              <form onSubmit={addSavedQuestion} className="space-y-2.5 rounded-xl border border-slate-800 bg-[#090f1a] p-3.5">
                <div className="flex gap-2">
                  <select
                    value={newQCat}
                    onChange={(e) => setNewQCat(e.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option>Personal Interview</option>
                    <option>Defence Affairs</option>
                    <option>GTO / Lecturette</option>
                    <option>Conference</option>
                  </select>
                  <input
                    value={newQText}
                    onChange={(e) => setNewQText(e.target.value)}
                    placeholder="Add a custom question to practice..."
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    value={newQNotes}
                    onChange={(e) => setNewQNotes(e.target.value)}
                    placeholder="Key bullet points for your answer..."
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#6f8550] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {savedQuestions.map((sq) => (
                  <div
                    key={sq.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#090f1a] p-3.5"
                  >
                    <div>
                      <span className="font-mono-tech text-[10px] text-[#8da668]">{sq.category}</span>
                      <p className="text-xs font-semibold text-slate-100">{sq.question}</p>
                      {sq.notes && <p className="mt-1 text-[11px] text-slate-400">{sq.notes}</p>}
                    </div>
                    <button
                      onClick={() => deleteSavedQuestion(sq.id)}
                      className="text-slate-500 hover:text-red-400"
                      aria-label="Delete saved question"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="command-card p-6 lg:col-span-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-white">
                Mock Interview &amp; Practice History
              </h2>
              <div className="space-y-2.5">
                {historyData.interviews.map((i, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-100">
                        Mock Interview · {String(i.entry_type)} ({String(i.mode).toUpperCase()})
                      </p>
                      <p className="text-slate-400">
                        Status: {String(i.status)} · {Math.round(Number(i.duration_sec || 0) / 60)} min
                      </p>
                    </div>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      {new Date(String(i.created_at)).toLocaleDateString()}
                    </span>
                  </div>
                ))}
                {historyData.attempts.map((a, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090f1a] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-100">
                        {String(a.module)} · {String(a.sub_type)}
                      </p>
                      <p className="text-slate-400">Difficulty: {String(a.difficulty)}</p>
                    </div>
                    <span className="rounded bg-[#6f8550]/20 px-2 py-0.5 font-mono-tech text-xs text-[#9fb87a]">
                      {Number(a.score)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
