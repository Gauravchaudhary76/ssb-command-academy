import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";
import { UserProfile, EntryType, PrepLevel } from "@/types/ssb";

const SESSION_COOKIE = "ssb_session";
const SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || "ssb-command-academy-dev-secret-change-in-production"
);

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string) {
  const token = await createSessionToken(userId);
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

export async function getCurrentUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const db = getDb();

  if (token) {
    const userId = await verifySessionToken(token);
    if (userId) {
      const row = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as
        | Record<string, unknown>
        | undefined;
      if (row) return mapUserRow(row);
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
