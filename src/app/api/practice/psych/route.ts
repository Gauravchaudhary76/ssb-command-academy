import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { evaluatePsychSubmission } from "@/lib/ai/engine";

export const runtime = "nodejs";

const psychSchema = z.object({
  testType: z.enum(["TAT", "WAT", "SRT", "SDT"]),
  promptId: z.string().min(1),
  promptText: z.string().min(1),
  responseText: z.string().min(2),
});

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const testType = req.nextUrl.searchParams.get("testType");
  const db = getDb();
  const rows = testType
    ? (db
        .prepare(
          "SELECT * FROM psych_submissions WHERE user_id = ? AND test_type = ? ORDER BY created_at DESC LIMIT 20"
        )
        .all(user.id, testType) as Array<Record<string, unknown>>)
    : (db
        .prepare(
          "SELECT * FROM psych_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 25"
        )
        .all(user.id) as Array<Record<string, unknown>>);

  const submissions = rows.map((r) => ({
    id: String(r.id),
    testType: String(r.test_type),
    promptId: String(r.prompt_id),
    response: safeParseJson(r.response_json as string, {}),
    feedback: safeParseJson(r.feedback_json as string, {}),
    createdAt: String(r.created_at),
  }));

  return NextResponse.json({ submissions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = psychSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid psychology submission" }, { status: 400 });
  }

  const feedback = await evaluatePsychSubmission({
    userId: user.id,
    testType: parsed.data.testType,
    prompt: parsed.data.promptText,
    responseText: parsed.data.responseText,
  });

  const id = `psy-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const db = getDb();

  db.prepare(`
    INSERT INTO psych_submissions (id, user_id, test_type, prompt_id, response_json, feedback_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    parsed.data.testType,
    parsed.data.promptId,
    JSON.stringify({ prompt: parsed.data.promptText, text: parsed.data.responseText }),
    JSON.stringify(feedback),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, feedback, createdAt: now }, { status: 201 });
}
