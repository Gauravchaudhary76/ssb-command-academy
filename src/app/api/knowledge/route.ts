import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { DEFENCE_QUIZZES, DefenceQuizQuestion } from "@/lib/data/defence-knowledge";
import {
  generateDynamicDefenceQuizzes,
  getActiveDefenceQuizzes,
  syncLiveDefenceNews,
} from "@/lib/live-sync";

export const runtime = "nodejs";

const quizSubmitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedIndex: z.number().int(),
    })
  ),
  durationSec: z.number().min(0).default(120),
});

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const force = req.nextUrl.searchParams.get("sync") === "1";
  const { briefings, syncedNow, lastSyncedAt } = await syncLiveDefenceNews(force);
  const quizzes = getActiveDefenceQuizzes();

  return NextResponse.json({
    briefings,
    quizzes,
    syncedNow,
    lastSyncedAt,
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body?.action === "sync_news") {
    const data = await syncLiveDefenceNews(true);
    return NextResponse.json(data);
  }

  if (body?.action === "generate_quiz") {
    const quizzes = await generateDynamicDefenceQuizzes(user.id);
    return NextResponse.json({ quizzes });
  }

  const parsed = quizSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid quiz submission" }, { status: 400 });
  }

  const db = getDb();
  const dynRows = db
    .prepare("SELECT payload_json FROM dynamic_questions WHERE kind = 'DEFENCE_MCQ'")
    .all() as Array<{ payload_json: string }>;
  const dynQuestions = dynRows
    .map((r) => safeParseJson<DefenceQuizQuestion | null>(r.payload_json, null))
    .filter((q): q is DefenceQuizQuestion => Boolean(q));

  const qMap = new Map([...dynQuestions, ...DEFENCE_QUIZZES].map((q) => [q.id, q]));
  let correct = 0;
  const breakdown = parsed.data.answers.map((a) => {
    const q = qMap.get(a.questionId);
    const isCorrect = q ? q.correctIndex === a.selectedIndex : false;
    if (isCorrect) correct++;
    return {
      questionId: a.questionId,
      isCorrect,
      correctIndex: q?.correctIndex ?? -1,
      explanation: q?.explanation ?? "",
    };
  });

  const total = Math.max(1, parsed.data.answers.length);
  const percentScore = Math.round((correct / total) * 100);
  const id = `dq-${crypto.randomUUID().slice(0, 8)}`;

  db.prepare(`
    INSERT INTO practice_attempts (id, user_id, module, sub_type, difficulty, score, max_score, duration_sec, responses_json, feedback_json, created_at)
    VALUES (?, ?, 'DEFENCE_QUIZ', 'Daily Defence GK', 'Intermediate', ?, 100, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    percentScore,
    parsed.data.durationSec,
    JSON.stringify(parsed.data.answers),
    JSON.stringify({ correct, total }),
    new Date().toISOString()
  );

  touchUserStreak(user.id);
  return NextResponse.json({ id, correct, total, percentScore, breakdown });
}
