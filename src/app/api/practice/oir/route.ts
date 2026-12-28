import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { OIR_QUESTIONS } from "@/lib/data/oir-bank";
import { generateProceduralOIRSet } from "@/lib/live-sync";
import { DifficultyLevel, OIRQuestion } from "@/types/ssb";

export const runtime = "nodejs";

const submitSchema = z.object({
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced", "Mixed"]).default("Intermediate"),
  category: z.string().default("Mixed"),
  durationSec: z.number().min(0),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedIndex: z.number().int().min(-1).max(10),
    })
  ),
});

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const difficulty = req.nextUrl.searchParams.get("difficulty") || "All";
  const category = req.nextUrl.searchParams.get("category") || "All";
  const shuffle = req.nextUrl.searchParams.get("shuffle") === "1";
  const generateFresh = req.nextUrl.searchParams.get("generate") === "1";

  const db = getDb();
  let freshSet: OIRQuestion[] = [];

  if (generateFresh) {
    const genDiff: DifficultyLevel =
      difficulty === "Beginner" || difficulty === "Advanced" ? difficulty : "Intermediate";
    freshSet = generateProceduralOIRSet(genDiff);
    const now = new Date().toISOString();
    const insert = db.prepare(`
      INSERT OR REPLACE INTO dynamic_questions (id, kind, topic, difficulty, payload_json, created_at)
      VALUES (?, 'OIR', ?, ?, ?, ?)
    `);
    for (const q of freshSet) {
      insert.run(q.id, q.category, q.difficulty, JSON.stringify(q), now);
    }
  }

  let items = [...freshSet, ...OIR_QUESTIONS].filter((q) => {
    const diffOk = difficulty === "All" || q.difficulty === difficulty;
    const catOk = category === "All" || q.category === category;
    return diffOk && catOk;
  });

  if (shuffle) {
    items = [...items].sort(() => Math.random() - 0.5);
  }

  const history = db
    .prepare(
      "SELECT id, sub_type, difficulty, score, max_score, duration_sec, created_at FROM practice_attempts WHERE user_id = ? AND module = 'OIR' ORDER BY created_at DESC LIMIT 10"
    )
    .all(user.id);

  return NextResponse.json({ questions: items, history, generatedCount: freshSet.length });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid OIR submission" }, { status: 400 });
  }

  const db = getDb();
  const dynRows = db
    .prepare("SELECT payload_json FROM dynamic_questions WHERE kind = 'OIR'")
    .all() as Array<{ payload_json: string }>;
  const dynQuestions = dynRows
    .map((r) => safeParseJson<OIRQuestion | null>(r.payload_json, null))
    .filter((q): q is OIRQuestion => Boolean(q));

  const questionMap = new Map([...dynQuestions, ...OIR_QUESTIONS].map((q) => [q.id, q]));
  let correct = 0;
  const breakdown = parsed.data.answers.map((ans) => {
    const q = questionMap.get(ans.questionId);
    const isCorrect = q ? q.correctIndex === ans.selectedIndex : false;
    if (isCorrect) correct++;
    return {
      questionId: ans.questionId,
      selectedIndex: ans.selectedIndex,
      correctIndex: q?.correctIndex ?? -1,
      isCorrect,
      explanation: q?.explanation ?? "",
      category: q?.category ?? "General",
    };
  });

  const total = Math.max(1, parsed.data.answers.length);
  const percentScore = Math.round((correct / total) * 100);
  const id = `oir-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO practice_attempts (id, user_id, module, sub_type, difficulty, score, max_score, duration_sec, responses_json, feedback_json, created_at)
    VALUES (?, ?, 'OIR', ?, ?, ?, 100, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    parsed.data.category,
    parsed.data.difficulty,
    percentScore,
    parsed.data.durationSec,
    JSON.stringify(parsed.data.answers),
    JSON.stringify({ correct, total, percentScore }),
    now
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, correct, total, percentScore, breakdown });
}
