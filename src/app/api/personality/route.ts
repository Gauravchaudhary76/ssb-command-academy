import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { analyzeSpeechAndEvaluate } from "@/lib/ai/comm-coach";

export const runtime = "nodejs";

const logSchema = z.object({
  skillArea: z.string().min(2),
  exerciseTitle: z.string().min(2),
  responseText: z.string().min(10),
  durationSec: z.number().min(1).default(60),
  selfRating: z.number().min(1).max(5).default(3),
  mode: z
    .enum([
      "speaking_analysis",
      "public_speaking",
      "daily_challenge",
      "interview_training",
      "challenge",
    ])
    .default("speaking_analysis"),
  audioRecordingUrl: z.string().max(4000000).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM personality_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30")
    .all(user.id) as Array<Record<string, unknown>>;

  const logs = rows.map((r) => ({
    id: String(r.id),
    skillArea: String(r.skill_area),
    exerciseTitle: String(r.exercise_title),
    responseText: String(r.response_text),
    durationSec: Number(r.duration_sec || 0),
    selfRating: Number(r.self_rating || 3),
    mode: String(r.mode || "challenge"),
    audioRecordingUrl: r.audio_recording_url ? String(r.audio_recording_url) : null,
    metrics: safeParseJson(r.metrics_json as string, null),
    aiFeedback: safeParseJson(r.ai_feedback_json as string, {}),
    createdAt: String(r.created_at),
  }));

  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = logSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide at least 10 characters of spoken or written input." },
      { status: 400 }
    );
  }

  const metrics = await analyzeSpeechAndEvaluate({
    userId: user.id,
    mode: parsed.data.mode,
    prompt: parsed.data.exerciseTitle,
    transcript: parsed.data.responseText.trim(),
    durationSec: parsed.data.durationSec,
  });

  const aiFeedback = {
    clarity: metrics.clarityScore,
    fillerRisk:
      metrics.fillerCount === 0
        ? "Low"
        : metrics.fillerCount <= 2
        ? "Moderate"
        : "High",
    tip: metrics.suggestions[0] || "Steady conversational delivery.",
  };

  const id = `pl-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO personality_logs (
      id, user_id, skill_area, exercise_title, response_text, duration_sec,
      self_rating, mode, audio_recording_url, metrics_json, ai_feedback_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    parsed.data.skillArea,
    parsed.data.exerciseTitle,
    parsed.data.responseText.trim(),
    parsed.data.durationSec,
    parsed.data.selfRating,
    parsed.data.mode,
    parsed.data.audioRecordingUrl ?? null,
    JSON.stringify(metrics),
    JSON.stringify(aiFeedback),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, metrics, aiFeedback, createdAt: now }, { status: 201 });
}
