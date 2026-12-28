import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import {
  clearSessionCookie,
  getCurrentUser,
  mapUserRow,
  setSessionCookie,
  touchUserStreak,
} from "@/lib/auth";
import { generateStudyPlanTasks } from "@/lib/study-plan";

export const runtime = "nodejs";

const authSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("login"),
    email: z.string().email(),
    password: z.string().min(4),
  }),
  z.object({
    action: z.literal("register"),
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    entryType: z.enum(["NDA", "CDS", "AFCAT", "NCC Special Entry", "TGC / TES / Other"]).default("CDS"),
    prepLevel: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
    targetBoard: z.string().default("19 SSB Allahabad"),
  }),
  z.object({
    action: z.literal("demo"),
  }),
  z.object({
    action: z.literal("logout"),
  }),
]);

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = authSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = getDb();
    const data = parsed.data;

    if (data.action === "logout") {
      await clearSessionCookie();
      return NextResponse.json({ ok: true });
    }

    if (data.action === "demo") {
      const demo = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get("cadet@ssbacademy.in") as Record<string, unknown> | undefined;
      if (!demo) {
        return NextResponse.json({ error: "Demo account unavailable" }, { status: 404 });
      }
      const demoUser = mapUserRow(demo);
      await setSessionCookie(demoUser);
      touchUserStreak(String(demo.id));
      return NextResponse.json({ user: demoUser });
    }

    if (data.action === "login") {
      const row = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(data.email.toLowerCase().trim()) as Record<string, unknown> | undefined;
      if (!row || !bcrypt.compareSync(data.password, String(row.password_hash))) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
      const loggedUser = mapUserRow(row);
      await setSessionCookie(loggedUser);
      touchUserStreak(String(row.id));
      return NextResponse.json({ user: loggedUser });
    }

    // Register
    const emailNorm = data.email.toLowerCase().trim();
    const exists = db.prepare("SELECT id FROM users WHERE email = ?").get(emailNorm);
    if (exists) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const userId = `usr-${crypto.randomUUID().slice(0, 10)}`;
    const now = new Date().toISOString();
    const today = now.slice(0, 10);
    const passwordHash = bcrypt.hashSync(data.password, 10);
    const weakAreas = ["GTO Tasks", "Personal Interview"];

    db.prepare(`
      INSERT INTO users (
        id, email, name, password_hash, entry_type, prep_level, target_board,
        daily_hours, available_days, weak_areas_json, streak_count, last_active_date,
        privacy_share_analytics, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 2, 15, ?, 1, ?, 0, ?)
    `).run(
      userId,
      emailNorm,
      data.name.trim(),
      passwordHash,
      data.entryType,
      data.prepLevel,
      data.targetBoard,
      JSON.stringify(weakAreas),
      today,
      now
    );

    db.prepare(`
      INSERT INTO ai_settings (user_id, provider, model, encrypted_api_key, voice_enabled, webcam_enabled, updated_at)
      VALUES (?, 'local', 'adaptive-io-v2', NULL, 1, 0, ?)
    `).run(userId, now);

    db.prepare(`
      INSERT INTO piq_profiles (user_id, full_name, education_json, updated_at)
      VALUES (?, ?, '[]', ?)
    `).run(userId, data.name.trim(), now);

    const tasks = generateStudyPlanTasks({
      durationDays: 15,
      entryType: data.entryType,
      prepLevel: data.prepLevel,
      dailyHours: 2,
      weakAreas,
    });

    db.prepare(`
      INSERT INTO study_plans (id, user_id, duration_days, entry_type, prep_level, daily_hours, weak_areas_json, tasks_json, created_at, updated_at)
      VALUES (?, ?, 15, ?, ?, 2, ?, ?, ?, ?)
    `).run(
      `plan-${crypto.randomUUID().slice(0, 8)}`,
      userId,
      data.entryType,
      data.prepLevel,
      JSON.stringify(weakAreas),
      JSON.stringify(tasks),
      now,
      now
    );

    const created = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as Record<
      string,
      unknown
    >;
    const createdUser = mapUserRow(created);
    await setSessionCookie(createdUser);
    return NextResponse.json({ user: createdUser }, { status: 201 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
