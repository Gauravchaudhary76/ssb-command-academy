import { PersonalityLabClient } from "@/components/PersonalityLabClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function PersonalityPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <PersonalityLabClient user={user} aiLabel={aiLabel} />;
}
