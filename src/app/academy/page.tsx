import { AcademyOverviewClient } from "@/components/AcademyOverviewClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function AcademyPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <AcademyOverviewClient user={user} aiLabel={aiLabel} />;
}
