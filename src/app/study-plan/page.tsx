import { StudyPlanClient } from "@/components/StudyPlanClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function StudyPlanPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <StudyPlanClient user={user} aiLabel={aiLabel} />;
}
