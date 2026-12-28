import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { evaluatePPDTSubmission } from "@/lib/ai/engine";

export const runtime = "nodejs";

const ppdtSchema = z.object({
  imageId: z.string().min(1),
  imageTitle: z.string().min(1),
  characters: z
    .array(
      z.object({
        age: z.number().min(5).max(95),
        sex: z.enum(["M", "F", "O"]),
        mood: z.enum(["+", "-", "0"]),
      })
    )
    .default([]),
  action: z.string().min(3),
  story: z.string().min(20),
  narrationTranscript: z.string().default(""),
  gdNotes: z.string().default(""),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM ppdt_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(user.id) as Array<Record<string, unknown>>;

  const history = rows.map((r) => ({
    id: String(r.id),
    imageId: String(r.image_id),
    imageTitle: String(r.image_title),
    characters: safeParseJson(r.characters_json as string, []),
    action: String(r.action),
    story: String(r.story),
    narrationTranscript: String(r.narration_transcript),
    gdNotes: String(r.gd_notes),
    feedback: safeParseJson(r.feedback_json as string, {}),
    createdAt: String(r.created_at),
  }));

  return NextResponse.json({ history });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = ppdtSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please write a complete PPDT action and story (min 20 characters)." },
      { status: 400 }
    );
  }

  const feedback = await evaluatePPDTSubmission({
    userId: user.id,
    imageTitle: parsed.data.imageTitle,
    action: parsed.data.action,
    story: parsed.data.story,
    narrationTranscript: parsed.data.narrationTranscript,
  });

  const id = `ppdt-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO ppdt_history (id, user_id, image_id, image_title, characters_json, action, story, narration_transcript, gd_notes, feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    parsed.data.imageId,
    parsed.data.imageTitle,
    JSON.stringify(parsed.data.characters),
    parsed.data.action,
    parsed.data.story,
    parsed.data.narrationTranscript,
    parsed.data.gdNotes,
    JSON.stringify(feedback),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, feedback, createdAt: now }, { status: 201 });
}
