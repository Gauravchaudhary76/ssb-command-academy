import { AnalyticsClient } from "@/components/AnalyticsClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <AnalyticsClient user={user} aiLabel={aiLabel} />;
}
