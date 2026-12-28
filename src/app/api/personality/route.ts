import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

const logSchema = z.object({
  skillArea: z.string().min(2),
  exerciseTitle: z.string().min(2),
  responseText: z.string().min(15),
  durationSec: z.number().min(0).default(60),
  selfRating: z.number().min(1).max(5).default(3),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM personality_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(user.id) as Array<Record<string, unknown>>;

  const logs = rows.map((r) => ({
    id: String(r.id),
    skillArea: String(r.skill_area),
    exerciseTitle: String(r.exercise_title),
    responseText: String(r.response_text),
    durationSec: Number(r.duration_sec || 0),
    selfRating: Number(r.self_rating || 3),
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
    return NextResponse.json({ error: "Please write at least 15 characters." }, { status: 400 });
  }

  const text = parsed.data.responseText.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const fillers = (text.match(/\b(umm|uhh|like|basically|actually)\b/gi) || []).length;
  const clarity = Math.min(92, Math.max(60, 65 + Math.min(20, Math.round(words / 4)) - fillers * 3));

  const aiFeedback = {
    clarity,
    fillerRisk: fillers === 0 ? "Low" : fillers <= 2 ? "Moderate" : "High",
    tip:
      words < 30
        ? "Develop your point with one concrete example and a crisp takeaway sentence."
        : fillers > 1
        ? "Replace filler words with a silent 1-second pause between thoughts."
        : "Crisp articulation and natural pacing. Keep practicing aloud to lock in vocal steadiness.",
  };

  const id = `pl-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO personality_logs (id, user_id, skill_area, exercise_title, response_text, duration_sec, self_rating, ai_feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    parsed.data.skillArea,
    parsed.data.exerciseTitle,
    text,
    parsed.data.durationSec,
    parsed.data.selfRating,
    JSON.stringify(aiFeedback),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, aiFeedback, createdAt: now }, { status: 201 });
}
