import { getCurrentUser } from "./auth";
import { getUserAIConfig } from "./ai/engine";
import { UserProfile } from "@/types/ssb";

export async function getPageSession(): Promise<{
  user: UserProfile | null;
  aiLabel: string;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, aiLabel: "Adaptive IO Engine" };
  }
  const ai = getUserAIConfig(user.id);
  const aiLabel =
    ai.provider === "local"
      ? "Adaptive IO Engine (Local)"
      : `${ai.provider.toUpperCase()} · ${ai.model}`;
  return { user, aiLabel };
}
