import { KnowledgeClient } from "@/components/KnowledgeClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function KnowledgePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <KnowledgeClient user={user} aiLabel={aiLabel} />;
}
