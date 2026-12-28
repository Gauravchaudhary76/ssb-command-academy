import { InterviewSimulatorClient } from "@/components/InterviewSimulatorClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function InterviewPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <InterviewSimulatorClient user={user} aiLabel={aiLabel} />;
}
