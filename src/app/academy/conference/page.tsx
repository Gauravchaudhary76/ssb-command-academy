import { ConferenceClient } from "@/components/ConferenceClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function ConferencePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <ConferenceClient user={user} aiLabel={aiLabel} />;
}
