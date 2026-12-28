import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { getCurrentUser, mapUserRow, setSessionCookie } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { decryptSecret, encryptSecret, maskApiKey } from "@/lib/crypto";
import { defaultModelForProvider } from "@/lib/ai/engine";
import { AIProviderType } from "@/types/ssb";

export const runtime = "nodejs";

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  entryType: z.enum(["NDA", "CDS", "AFCAT", "NCC Special Entry", "TGC / TES / Other"]).optional(),
  prepLevel: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
  targetBoard: z.string().min(2).optional(),
  dailyHours: z.number().min(0.5).max(12).optional(),
  privacyShareAnalytics: z.boolean().optional(),
  aiSettings: z
    .object({
      provider: z.enum(["local", "gemini", "openai", "anthropic"]),
      model: z.string().min(1),
      apiKey: z.string().optional(),
      clearApiKey: z.boolean().optional(),
      voiceEnabled: z.boolean(),
      webcamEnabled: z.boolean(),
    })
    .optional(),
});

const savedQuestionSchema = z.object({
  category: z.string().min(1),
  question: z.string().min(3),
  notes: z.string().default(""),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getDb();
  const aiRow = db
    .prepare("SELECT * FROM ai_settings WHERE user_id = ?")
    .get(user.id) as Record<string, unknown> | undefined;

  const decrypted = decryptSecret(aiRow?.encrypted_api_key as string | null);

  const savedQuestions = db
    .prepare("SELECT * FROM saved_questions WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id);

  const interviews = db
    .prepare(
      "SELECT id, mode, entry_type, status, duration_sec, created_at, completed_at FROM interview_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 15"
    )
    .all(user.id);

  const attempts = db
    .prepare(
      "SELECT id, module, sub_type, difficulty, score, max_score, duration_sec, created_at FROM practice_attempts WHERE user_id = ? ORDER BY created_at DESC LIMIT 20"
    )
    .all(user.id);

  return NextResponse.json({
    user,
    aiSettings: {
      provider: (aiRow?.provider as AIProviderType) || "local",
      model: String(aiRow?.model || "adaptive-io-v2"),
      hasApiKey: Boolean(decrypted),
      maskedKey: maskApiKey(decrypted),
      voiceEnabled: aiRow ? Boolean(aiRow.voice_enabled) : true,
      webcamEnabled: aiRow ? Boolean(aiRow.webcam_enabled) : false,
    },
    savedQuestions,
    interviews,
    attempts,
  });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings data" }, { status: 400 });
  }

  const d = parsed.data;
  const db = getDb();

  db.prepare(`
    UPDATE users
    SET name = COALESCE(?, name),
        entry_type = COALESCE(?, entry_type),
        prep_level = COALESCE(?, prep_level),
        target_board = COALESCE(?, target_board),
        daily_hours = COALESCE(?, daily_hours),
        privacy_share_analytics = COALESCE(?, privacy_share_analytics)
    WHERE id = ?
  `).run(
    d.name ?? null,
    d.entryType ?? null,
    d.prepLevel ?? null,
    d.targetBoard ?? null,
    d.dailyHours ?? null,
    d.privacyShareAnalytics === undefined ? null : d.privacyShareAnalytics ? 1 : 0,
    user.id
  );

  if (d.aiSettings) {
    const existingAi = db
      .prepare("SELECT encrypted_api_key FROM ai_settings WHERE user_id = ?")
      .get(user.id) as { encrypted_api_key: string | null } | undefined;

    let nextEncrypted = existingAi?.encrypted_api_key ?? null;
    if (d.aiSettings.clearApiKey) {
      nextEncrypted = null;
    } else if (d.aiSettings.apiKey && d.aiSettings.apiKey.trim().length > 4) {
      nextEncrypted = encryptSecret(d.aiSettings.apiKey.trim());
    }

    const modelName =
      d.aiSettings.model.trim() || defaultModelForProvider(d.aiSettings.provider);

    db.prepare(`
      INSERT INTO ai_settings (user_id, provider, model, encrypted_api_key, voice_enabled, webcam_enabled, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        provider=excluded.provider,
        model=excluded.model,
        encrypted_api_key=excluded.encrypted_api_key,
        voice_enabled=excluded.voice_enabled,
        webcam_enabled=excluded.webcam_enabled,
        updated_at=excluded.updated_at
    `).run(
      user.id,
      d.aiSettings.provider,
      modelName,
      nextEncrypted,
      d.aiSettings.voiceEnabled ? 1 : 0,
      d.aiSettings.webcamEnabled ? 1 : 0,
      new Date().toISOString()
    );
  }

  const updatedRow = db.prepare("SELECT * FROM users WHERE id = ?").get(user.id) as Record<
    string,
    unknown
  >;
  const updatedUser = mapUserRow(updatedRow);
  await setSessionCookie(updatedUser);
  return NextResponse.json({ user: updatedUser });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = savedQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question payload" }, { status: 400 });
  }

  const db = getDb();
  const id = `sq-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO saved_questions (id, user_id, category, question, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, user.id, parsed.data.category, parsed.data.question, parsed.data.notes, now);

  return NextResponse.json({ id, ok: true }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = req.nextUrl.searchParams.get("questionId");
  if (!id) return NextResponse.json({ error: "Missing questionId" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM saved_questions WHERE id = ? AND user_id = ?").run(id, user.id);
  return NextResponse.json({ ok: true });
}
