import { Day1Client } from "@/components/Day1Client";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function Day1Page() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <Day1Client user={user} aiLabel={aiLabel} />;
}
