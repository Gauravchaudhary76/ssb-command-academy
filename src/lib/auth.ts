import crypto from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";
import { generateStudyPlanTasks } from "./study-plan";
import { UserProfile, EntryType, PrepLevel } from "@/types/ssb";

const SESSION_COOKIE = "ssb_session";
const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "ssb-command-academy-dev-secret-change-in-production"
);

export interface SessionClaims {
  sub: string;
  email?: string;
  name?: string;
  entryType?: EntryType;
  prepLevel?: PrepLevel;
  targetBoard?: string;
  dailyHours?: number;
  availableDays?: number;
}

export async function createSessionToken(
  userOrId: string | Partial<UserProfile> & { id: string }
): Promise<string> {
  const payload: Record<string, unknown> =
    typeof userOrId === "string"
      ? { sub: userOrId }
      : {
          sub: userOrId.id,
          email: userOrId.email,
          name: userOrId.name,
          entryType: userOrId.entryType,
          prepLevel: userOrId.prepLevel,
          targetBoard: userOrId.targetBoard,
          dailyHours: userOrId.dailyHours,
          availableDays: userOrId.availableDays,
        };

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: typeof payload.email === "string" ? payload.email : undefined,
      name: typeof payload.name === "string" ? payload.name : undefined,
      entryType: (payload.entryType as EntryType) || undefined,
      prepLevel: (payload.prepLevel as PrepLevel) || undefined,
      targetBoard: typeof payload.targetBoard === "string" ? payload.targetBoard : undefined,
      dailyHours: typeof payload.dailyHours === "number" ? payload.dailyHours : undefined,
      availableDays: typeof payload.availableDays === "number" ? payload.availableDays : undefined,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(userOrId: string | (Partial<UserProfile> & { id: string })) {
  const token = await createSessionToken(userOrId);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export function mapUserRow(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    entryType: (row.entry_type as EntryType) || "CDS",
    prepLevel: (row.prep_level as PrepLevel) || "Intermediate",
    targetBoard: String(row.target_board || "21 SSB Bhopal"),
    dailyHours: Number(row.daily_hours || 2.5),
    availableDays: Number(row.available_days || 15),
    weakAreas: safeParseJson<string[]>(row.weak_areas_json as string, []),
    streakCount: Number(row.streak_count || 1),
    lastActiveDate: row.last_active_date ? String(row.last_active_date) : null,
    privacyShareAnalytics: Boolean(row.privacy_share_analytics),
    createdAt: String(row.created_at),
  };
}

function hydrateVerifiedSessionUser(claims: SessionClaims): UserProfile | null {
  if (!claims.email) return null;
  const db = getDb();
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const entryType = claims.entryType || "CDS";
  const prepLevel = claims.prepLevel || "Intermediate";
  const targetBoard = claims.targetBoard || "19 SSB Allahabad";
  const dailyHours = claims.dailyHours || 2;
  const availableDays = claims.availableDays || 15;
  const weakAreas = ["GTO Tasks", "Personal Interview"];

  db.prepare(`
    INSERT OR IGNORE INTO users (
      id, email, name, password_hash, entry_type, prep_level, target_board,
      daily_hours, available_days, weak_areas_json, streak_count, last_active_date,
      privacy_share_analytics, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 0, ?)
  `).run(
    claims.sub,
    claims.email,
    claims.name || "Cadet",
    "hydrated-session",
    entryType,
    prepLevel,
    targetBoard,
    dailyHours,
    availableDays,
    JSON.stringify(weakAreas),
    today,
    now
  );

  db.prepare(`
    INSERT OR IGNORE INTO ai_settings (user_id, provider, model, encrypted_api_key, voice_enabled, webcam_enabled, updated_at)
    VALUES (?, 'local', 'adaptive-io-v2', NULL, 1, 0, ?)
  `).run(claims.sub, now);

  db.prepare(`
    INSERT OR IGNORE INTO piq_profiles (user_id, full_name, education_json, updated_at)
    VALUES (?, ?, '[]', ?)
  `).run(claims.sub, claims.name || "Cadet", now);

  const hasPlan = db
    .prepare("SELECT id FROM study_plans WHERE user_id = ? LIMIT 1")
    .get(claims.sub);
  if (!hasPlan) {
    const tasks = generateStudyPlanTasks({
      durationDays: availableDays === 7 || availableDays === 30 ? availableDays : 15,
      entryType,
      prepLevel,
      dailyHours,
      weakAreas,
    });
    db.prepare(`
      INSERT INTO study_plans (id, user_id, duration_days, entry_type, prep_level, daily_hours, weak_areas_json, tasks_json, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      `plan-${crypto.randomUUID().slice(0, 8)}`,
      claims.sub,
      availableDays === 7 || availableDays === 30 ? availableDays : 15,
      entryType,
      prepLevel,
      dailyHours,
      JSON.stringify(weakAreas),
      JSON.stringify(tasks),
      now,
      now
    );
  }

  const hydrated = db.prepare("SELECT * FROM users WHERE id = ?").get(claims.sub) as
    | Record<string, unknown>
    | undefined;
  return hydrated ? mapUserRow(hydrated) : null;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const db = getDb();

  if (token) {
    const claims = await verifySessionToken(token);
    if (claims) {
      const row = db.prepare("SELECT * FROM users WHERE id = ?").get(claims.sub) as
        | Record<string, unknown>
        | undefined;
      if (row) return mapUserRow(row);
      return hydrateVerifiedSessionUser(claims);
    }
  }

  return null;
}

export function touchUserStreak(userId: string) {
  const db = getDb();
  const row = db
    .prepare("SELECT streak_count, last_active_date FROM users WHERE id = ?")
    .get(userId) as { streak_count: number; last_active_date: string | null } | undefined;

  if (!row) return;
  const today = new Date().toISOString().slice(0, 10);
  if (row.last_active_date === today) return;

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak = row.last_active_date === yesterday ? row.streak_count + 1 : 1;

  db.prepare("UPDATE users SET streak_count = ?, last_active_date = ? WHERE id = ?").run(
    nextStreak,
    today,
    userId
  );
}

export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
