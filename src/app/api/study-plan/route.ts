import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, safeParseJson } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { generateStudyPlanTasks, rebalanceStudyPlanTasks } from "@/lib/study-plan";
import { StudyPlan, StudyPlanTask } from "@/types/ssb";

export const runtime = "nodejs";

const createPlanSchema = z.object({
  durationDays: z.union([z.literal(7), z.literal(15), z.literal(30)]),
  entryType: z.enum(["NDA", "CDS", "AFCAT", "NCC Special Entry", "TGC / TES / Other"]),
  prepLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
  dailyHours: z.number().min(0.5).max(10),
  weakAreas: z.array(z.string()).default([]),
});

const toggleTaskSchema = z.object({
  planId: z.string(),
  taskId: z.string(),
  completed: z.boolean(),
});

function mapPlanRow(row: Record<string, unknown>): StudyPlan {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    durationDays: Number(row.duration_days) as 7 | 15 | 30,
    entryType: row.entry_type as StudyPlan["entryType"],
    prepLevel: row.prep_level as StudyPlan["prepLevel"],
    dailyHours: Number(row.daily_hours),
    weakAreas: safeParseJson<string[]>(row.weak_areas_json as string, []),
    tasks: safeParseJson<StudyPlanTask[]>(row.tasks_json as string, []),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM study_plans WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1")
    .get(user.id) as Record<string, unknown> | undefined;

  return NextResponse.json({ plan: row ? mapPlanRow(row) : null });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createPlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan parameters" }, { status: 400 });
  }

  const d = parsed.data;
  const tasks = generateStudyPlanTasks(d);
  const now = new Date().toISOString();
  const id = `plan-${crypto.randomUUID().slice(0, 8)}`;

  const db = getDb();
  db.prepare(`
    INSERT INTO study_plans (id, user_id, duration_days, entry_type, prep_level, daily_hours, weak_areas_json, tasks_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    user.id,
    d.durationDays,
    d.entryType,
    d.prepLevel,
    d.dailyHours,
    JSON.stringify(d.weakAreas),
    JSON.stringify(tasks),
    now,
    now
  );

  db.prepare(`
    UPDATE users SET entry_type = ?, prep_level = ?, daily_hours = ?, available_days = ?, weak_areas_json = ?
    WHERE id = ?
  `).run(d.entryType, d.prepLevel, d.dailyHours, d.durationDays, JSON.stringify(d.weakAreas), user.id);

  const row = db.prepare("SELECT * FROM study_plans WHERE id = ?").get(id) as Record<
    string,
    unknown
  >;
  return NextResponse.json({ plan: mapPlanRow(row) }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = toggleTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task update" }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM study_plans WHERE id = ? AND user_id = ?")
    .get(parsed.data.planId, user.id) as Record<string, unknown> | undefined;
  if (!row) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  const plan = mapPlanRow(row);
  const updated = plan.tasks.map((t) =>
    t.id === parsed.data.taskId ? { ...t, completed: parsed.data.completed } : t
  );
  const rebalanced = rebalanceStudyPlanTasks(updated, plan.weakAreas);
  const now = new Date().toISOString();

  db.prepare("UPDATE study_plans SET tasks_json = ?, updated_at = ? WHERE id = ?").run(
    JSON.stringify(rebalanced),
    now,
    plan.id
  );

  return NextResponse.json({
    plan: { ...plan, tasks: rebalanced, updatedAt: now },
  });
}
