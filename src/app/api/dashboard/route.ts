import { NextResponse } from "next/server";
import { getCurrentUser, touchUserStreak } from "@/lib/auth";
import { buildUserAnalytics } from "@/lib/analytics";
import { getUserAIConfig } from "@/lib/ai/engine";
import { syncLiveDefenceNews } from "@/lib/live-sync";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  touchUserStreak(user.id);
  const analytics = buildUserAnalytics(user.id);
  const aiConfig = getUserAIConfig(user.id);
  const { briefings, lastSyncedAt } = await syncLiveDefenceNews(false);

  return NextResponse.json({
    user,
    analytics,
    aiStatus: {
      provider: aiConfig.provider,
      model: aiConfig.model,
      hasExternalKey: Boolean(aiConfig.apiKey),
      voiceEnabled: aiConfig.voiceEnabled,
      webcamEnabled: aiConfig.webcamEnabled,
    },
    currentAffairs: briefings.slice(0, 4),
    lastSyncedAt,
  });
}
