import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

const gtoPracticeSchema = z.object({
  taskType: z.string().min(2),
  topic: z.string().min(3),
  responseText: z.string().min(15),
  durationSec: z.number().min(0).default(120),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = gtoPracticeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please write at least 15 characters for evaluation." }, { status: 400 });
  }

  const text = parsed.data.responseText.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const hasStructure = /\b(first|second|priority|therefore|india|team|route|resource|minute)\b/i.test(text);
  const hasCollaboration = /\b(agree|adding|team|together|divide|sub-group|consensus|build)\b/i.test(text);

  const score = Math.min(92, Math.max(62, 62 + Math.min(18, Math.round(words / 4)) + (hasStructure ? 8 : 0) + (hasCollaboration ? 6 : 0)));

  const feedback = {
    score,
    structure: hasStructure ? "Well-structured reasoning with clear priorities." : "Break your intervention into 2 numbered points or priority tiers.",
    teamTone: hasCollaboration ? "Constructive group-oriented phrasing." : "Acknowledge peer perspectives before introducing your new dimension.",
    followUpQuestion:
      "GTO Follow-Up: If two group members strongly oppose your priority sequence, how would you reconcile both plans within 60 seconds?",
  };

  const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO practice_attempts (id, user_id, module, sub_type, difficulty, score, max_score, duration_sec, responses_json, feedback_json, created_at)
    VALUES (?, ?, 'GTO_DISCUSSION', ?, 'Intermediate', ?, 100, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    `${parsed.data.taskType} - ${parsed.data.topic.slice(0, 40)}`,
    score,
    parsed.data.durationSec,
    JSON.stringify(parsed.data),
    JSON.stringify(feedback),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, feedback });
}
