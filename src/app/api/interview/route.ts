import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { mapPIQRow } from "@/lib/piq";
import {
  evaluateInterviewSession,
  generateNextInterviewTurn,
} from "@/lib/ai/engine";
import { DifficultyLevel, InterviewTurn } from "@/types/ssb";

export const runtime = "nodejs";

const interviewActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    mode: z.enum(["text", "voice"]).default("text"),
    entryType: z
      .enum(["NDA", "CDS", "AFCAT", "NCC Special Entry", "TGC / TES / Other"])
      .optional(),
    difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Intermediate"),
    targetDurationMin: z.union([z.literal(15), z.literal(30), z.literal(45)]).default(30),
  }),
  z.object({
    action: z.literal("turn"),
    sessionId: z.string().min(1),
    answerText: z.string().min(2),
    elapsedSec: z.number().min(0).default(0),
  }),
  z.object({
    action: z.literal("pause"),
    sessionId: z.string().min(1),
    elapsedSec: z.number().min(0).default(0),
  }),
  z.object({
    action: z.literal("resume"),
    sessionId: z.string().min(1),
  }),
  z.object({
    action: z.literal("complete"),
    sessionId: z.string().min(1),
    durationSec: z.number().min(0).default(0),
    audioRecordingUrl: z.string().max(4000000).optional(),
  }),
]);

function parseCompletedEvaluation(raw: unknown, status: unknown) {
  if (String(status) !== "completed") return null;
  const parsed = safeParseJson<Record<string, unknown> | null>(raw as string, null);
  if (!parsed || typeof parsed.communicationSkills !== "number") return null;
  return parsed;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sessionId = req.nextUrl.searchParams.get("sessionId");
  const db = getDb();

  if (sessionId) {
    const row = db
      .prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?")
      .get(sessionId, user.id) as Record<string, unknown> | undefined;
    if (!row) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    return NextResponse.json({
      session: {
        id: String(row.id),
        mode: String(row.mode),
        entryType: String(row.entry_type),
        difficulty: String(row.difficulty || "Intermediate"),
        targetDurationMin: Number(row.target_duration_min || 30),
        status: String(row.status),
        durationSec: Number(row.duration_sec || 0),
        transcript: safeParseJson<InterviewTurn[]>(row.transcript_json as string, []),
        evaluation: parseCompletedEvaluation(row.evaluation_json, row.status),
        audioRecordingUrl: row.audio_recording_url ? String(row.audio_recording_url) : null,
        createdAt: String(row.created_at),
        completedAt: row.completed_at ? String(row.completed_at) : null,
      },
    });
  }

  const rows = db
    .prepare("SELECT * FROM interview_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(user.id) as Array<Record<string, unknown>>;

  const sessions = rows.map((row) => ({
    id: String(row.id),
    mode: String(row.mode),
    entryType: String(row.entry_type),
    difficulty: String(row.difficulty || "Intermediate"),
    targetDurationMin: Number(row.target_duration_min || 30),
    status: String(row.status),
    durationSec: Number(row.duration_sec || 0),
    transcript: safeParseJson<InterviewTurn[]>(row.transcript_json as string, []),
    evaluation: parseCompletedEvaluation(row.evaluation_json, row.status),
    audioRecordingUrl: row.audio_recording_url ? String(row.audio_recording_url) : null,
    createdAt: String(row.created_at),
    completedAt: row.completed_at ? String(row.completed_at) : null,
  }));

  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = interviewActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid interview request" }, { status: 400 });
  }

  const db = getDb();
  const piqRow = db
    .prepare("SELECT * FROM piq_profiles WHERE user_id = ?")
    .get(user.id) as Record<string, unknown> | undefined;
  const piq = mapPIQRow(piqRow, user.id);

  if (parsed.data.action === "start") {
    const entryType = parsed.data.entryType || user.entryType;
    const firstTurn = await generateNextInterviewTurn({
      userId: user.id,
      piq,
      entryType,
      difficulty: parsed.data.difficulty,
      targetDurationMin: parsed.data.targetDurationMin,
      transcript: [],
      elapsedSec: 0,
    });

    const transcript: InterviewTurn[] = [
      {
        id: `t-${crypto.randomUUID().slice(0, 6)}`,
        role: "io",
        text: firstTurn.question,
        topic: firstTurn.topic,
        followUpReason: firstTurn.followUpReason,
        timestamp: new Date().toISOString(),
      },
    ];

    const id = `int-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO interview_sessions (
        id, user_id, mode, entry_type, difficulty, target_duration_min, status, duration_sec,
        transcript_json, evaluation_json, piq_snapshot_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'in_progress', 0, ?, '{}', ?, ?)
    `).run(
      id,
      user.id,
      parsed.data.mode,
      entryType,
      parsed.data.difficulty,
      parsed.data.targetDurationMin,
      JSON.stringify(transcript),
      JSON.stringify({ board: user.targetBoard, entryType, difficulty: parsed.data.difficulty }),
      now
    );

    touchUserStreak(user.id);
    return NextResponse.json({
      sessionId: id,
      entryType,
      difficulty: parsed.data.difficulty,
      targetDurationMin: parsed.data.targetDurationMin,
      mode: parsed.data.mode,
      transcript,
      shouldConclude: false,
    });
  }

  if (parsed.data.action === "pause") {
    db.prepare(
      "UPDATE interview_sessions SET status = 'paused', duration_sec = ? WHERE id = ? AND user_id = ?"
    ).run(parsed.data.elapsedSec, parsed.data.sessionId, user.id);
    return NextResponse.json({ status: "paused", elapsedSec: parsed.data.elapsedSec });
  }

  if (parsed.data.action === "resume") {
    db.prepare(
      "UPDATE interview_sessions SET status = 'in_progress' WHERE id = ? AND user_id = ?"
    ).run(parsed.data.sessionId, user.id);
    return NextResponse.json({ status: "in_progress" });
  }

  if (parsed.data.action === "turn") {
    const row = db
      .prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?")
      .get(parsed.data.sessionId, user.id) as Record<string, unknown> | undefined;
    if (!row) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    const transcript = safeParseJson<InterviewTurn[]>(row.transcript_json as string, []);
    const candidateTurn: InterviewTurn = {
      id: `t-${crypto.randomUUID().slice(0, 6)}`,
      role: "candidate",
      text: parsed.data.answerText.trim(),
      timestamp: new Date().toISOString(),
    };
    const updatedTranscript = [...transcript, candidateTurn];

    const next = await generateNextInterviewTurn({
      userId: user.id,
      piq,
      entryType: (row.entry_type as typeof user.entryType) || user.entryType,
      difficulty: (row.difficulty as DifficultyLevel) || "Intermediate",
      targetDurationMin: Number(row.target_duration_min || 30),
      transcript: updatedTranscript,
      elapsedSec: parsed.data.elapsedSec,
    });

    const ioTurn: InterviewTurn = {
      id: `t-${crypto.randomUUID().slice(0, 6)}`,
      role: "io",
      text: next.question,
      topic: next.topic,
      followUpReason: next.followUpReason,
      timestamp: new Date().toISOString(),
    };

    const finalTranscript = [...updatedTranscript, ioTurn];
    db.prepare(
      "UPDATE interview_sessions SET status = 'in_progress', transcript_json = ?, duration_sec = ? WHERE id = ?"
    ).run(JSON.stringify(finalTranscript), parsed.data.elapsedSec, parsed.data.sessionId);

    return NextResponse.json({
      transcript: finalTranscript,
      latestIO: ioTurn,
      shouldConclude: next.shouldConclude,
    });
  }

  // complete
  const row = db
    .prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?")
    .get(parsed.data.sessionId, user.id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Session not found" }, { status: 404 });

  const transcript = safeParseJson<InterviewTurn[]>(row.transcript_json as string, []);
  const durationSec = Math.max(parsed.data.durationSec, Number(row.duration_sec || 0));

  const evaluation = await evaluateInterviewSession({
    userId: user.id,
    piq,
    entryType: (row.entry_type as typeof user.entryType) || user.entryType,
    transcript,
    durationSec,
  });

  const completedAt = new Date().toISOString();
  db.prepare(`
    UPDATE interview_sessions
    SET status = 'completed', duration_sec = ?, evaluation_json = ?, audio_recording_url = COALESCE(?, audio_recording_url), completed_at = ?
    WHERE id = ?
  `).run(
    durationSec,
    JSON.stringify(evaluation),
    parsed.data.audioRecordingUrl ?? null,
    completedAt,
    parsed.data.sessionId
  );

  touchUserStreak(user.id);
  return NextResponse.json({
    sessionId: parsed.data.sessionId,
    status: "completed",
    transcript,
    evaluation,
    audioRecordingUrl: parsed.data.audioRecordingUrl ?? null,
    completedAt,
  });
}
