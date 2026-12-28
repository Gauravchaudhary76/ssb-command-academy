import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson, touchUserStreak } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  evaluateCommandTask,
  evaluateGDPerformance,
  evaluateGPEScenario,
  evaluateLecturette,
  generateGDGroupResponses,
} from "@/lib/ai/gto-engine";
import { COMMAND_TASK_SCENARIOS, GPE_SCENARIOS } from "@/lib/data/gto-scenarios";
import { getDynamicGTOTopics } from "@/lib/live-sync";
import { GDMessage } from "@/types/ssb";

export const runtime = "nodejs";

const gtoLegacySchema = z.object({
  taskType: z.string().min(2),
  topic: z.string().min(3),
  responseText: z.string().min(15),
  durationSec: z.number().min(0).default(120),
});

const gtoSimSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("gd_turn"),
    topicTitle: z.string().min(3),
    candidatePoint: z.string().min(4),
    transcript: z.array(
      z.object({
        id: z.string(),
        speaker: z.string(),
        chestNo: z.string(),
        stance: z.string(),
        role: z.enum(["candidate", "ai_peer"]),
        text: z.string(),
        timestamp: z.string(),
      })
    ),
  }),
  z.object({
    action: z.literal("gd_finish"),
    topicTitle: z.string().min(3),
    durationSec: z.number().min(0).default(180),
    transcript: z.array(
      z.object({
        id: z.string(),
        speaker: z.string(),
        chestNo: z.string(),
        stance: z.string(),
        role: z.enum(["candidate", "ai_peer"]),
        text: z.string(),
        timestamp: z.string(),
      })
    ),
  }),
  z.object({
    action: z.literal("gpe_submit"),
    scenarioId: z.string(),
    priorities: z.string().min(5),
    actionPlan: z.string().min(15),
    durationSec: z.number().min(0).default(300),
  }),
  z.object({
    action: z.literal("lecturette_submit"),
    topic: z.string().min(3),
    transcript: z.string().min(15),
    durationSec: z.number().min(1).default(120),
  }),
  z.object({
    action: z.literal("command_task_submit"),
    scenarioId: z.string(),
    selectedResources: z.array(z.string()).min(1),
    subordinatePlan: z.string().min(10),
    twistResponse: z.string().min(10),
    durationSec: z.number().min(0).default(180),
  }),
  z.object({
    action: z.literal("io_toggle"),
    obstacleName: z.string().min(2),
    notes: z.string().default("Completed practice drill"),
  }),
]);

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM gto_simulations WHERE user_id = ? ORDER BY created_at DESC LIMIT 30")
    .all(user.id) as Array<Record<string, unknown>>;

  const history = rows.map((r) => ({
    id: String(r.id),
    simType: String(r.sim_type),
    title: String(r.title),
    score: Number(r.score || 0),
    durationSec: Number(r.duration_sec || 0),
    transcript: safeParseJson(r.transcript_json as string, []),
    submission: safeParseJson(r.submission_json as string, {}),
    feedback: safeParseJson(r.feedback_json as string, {}),
    createdAt: String(r.created_at),
  }));

  const completedObstacles = history
    .filter((h) => h.simType === "IO")
    .map((h) => h.title);

  const dynamicTopics = await getDynamicGTOTopics();
  return NextResponse.json({ history, completedObstacles, dynamicTopics });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const db = getDb();
  const now = new Date().toISOString();

  if (body?.action) {
    const parsed = gtoSimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Virtual GTO payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.action === "gd_turn") {
      const peerReplies = await generateGDGroupResponses({
        userId: user.id,
        topicTitle: d.topicTitle,
        transcript: d.transcript as GDMessage[],
        candidatePoint: d.candidatePoint,
      });
      return NextResponse.json({ peerReplies });
    }

    if (d.action === "gd_finish") {
      const feedback = await evaluateGDPerformance({
        userId: user.id,
        topicTitle: d.topicTitle,
        transcript: d.transcript as GDMessage[],
      });
      const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(`
        INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
        VALUES (?, ?, 'GD', ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        user.id,
        d.topicTitle,
        feedback.score,
        d.durationSec,
        JSON.stringify(d.transcript),
        JSON.stringify({ turns: d.transcript.length }),
        JSON.stringify(feedback),
        now
      );
      touchUserStreak(user.id);
      return NextResponse.json({ id, feedback });
    }

    if (d.action === "gpe_submit") {
      const scenario =
        GPE_SCENARIOS.find((s) => s.id === d.scenarioId) || GPE_SCENARIOS[0];
      const feedback = await evaluateGPEScenario({
        userId: user.id,
        scenario,
        priorities: d.priorities,
        actionPlan: d.actionPlan,
        durationSec: d.durationSec,
      });
      const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(`
        INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
        VALUES (?, ?, 'GPE', ?, ?, ?, '[]', ?, ?, ?)
      `).run(
        id,
        user.id,
        scenario.title,
        feedback.score,
        d.durationSec,
        JSON.stringify({ priorities: d.priorities, actionPlan: d.actionPlan }),
        JSON.stringify(feedback),
        now
      );
      touchUserStreak(user.id);
      return NextResponse.json({ id, feedback, idealApproach: scenario.idealApproach });
    }

    if (d.action === "lecturette_submit") {
      const feedback = await evaluateLecturette({
        userId: user.id,
        topic: d.topic,
        transcript: d.transcript,
        durationSec: d.durationSec,
      });
      const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(`
        INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
        VALUES (?, ?, 'LECTURETTE', ?, ?, ?, '[]', ?, ?, ?)
      `).run(
        id,
        user.id,
        d.topic,
        feedback.score,
        d.durationSec,
        JSON.stringify({ transcript: d.transcript }),
        JSON.stringify(feedback),
        now
      );
      touchUserStreak(user.id);
      return NextResponse.json({ id, feedback });
    }

    if (d.action === "command_task_submit") {
      const scenario =
        COMMAND_TASK_SCENARIOS.find((s) => s.id === d.scenarioId) ||
        COMMAND_TASK_SCENARIOS[0];
      const feedback = await evaluateCommandTask({
        userId: user.id,
        scenario,
        selectedResources: d.selectedResources,
        subordinatePlan: d.subordinatePlan,
        twistResponse: d.twistResponse,
      });
      const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare(`
        INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
        VALUES (?, ?, 'COMMAND_TASK', ?, ?, ?, '[]', ?, ?, ?)
      `).run(
        id,
        user.id,
        scenario.title,
        feedback.score,
        d.durationSec,
        JSON.stringify({
          selectedResources: d.selectedResources,
          subordinatePlan: d.subordinatePlan,
          twistResponse: d.twistResponse,
        }),
        JSON.stringify(feedback),
        now
      );
      touchUserStreak(user.id);
      return NextResponse.json({ id, feedback });
    }

    const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(`
      INSERT INTO gto_simulations (id, user_id, sim_type, title, score, duration_sec, transcript_json, submission_json, feedback_json, created_at)
      VALUES (?, ?, 'IO', ?, 85, 180, '[]', ?, '{"note":"Individual obstacle drill logged."}', ?)
    `).run(id, user.id, d.obstacleName, JSON.stringify({ notes: d.notes }), now);
    touchUserStreak(user.id);
    return NextResponse.json({ id, ok: true });
  }

  const parsed = gtoLegacySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please write at least 15 characters for evaluation." },
      { status: 400 }
    );
  }

  const text = parsed.data.responseText.trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  const hasStructure = /\b(first|second|priority|therefore|india|team|route|resource|minute)\b/i.test(
    text
  );
  const hasCollaboration = /\b(agree|adding|team|together|divide|sub-group|consensus|build)\b/i.test(
    text
  );
  const score = Math.min(
    92,
    Math.max(
      62,
      62 + Math.min(18, Math.round(words / 4)) + (hasStructure ? 8 : 0) + (hasCollaboration ? 6 : 0)
    )
  );
  const feedback = {
    score,
    structure: hasStructure
      ? "Well-structured reasoning with clear priorities."
      : "Break your intervention into 2 numbered points or priority tiers.",
    teamTone: hasCollaboration
      ? "Constructive group-oriented phrasing."
      : "Acknowledge peer perspectives before introducing your new dimension.",
    followUpQuestion:
      "GTO Follow-Up: If two group members strongly oppose your priority sequence, how would you reconcile both plans within 60 seconds?",
  };

  const id = `gto-${crypto.randomUUID().slice(0, 8)}`;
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
