import { GTOClient } from "@/components/GTOClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function GTOPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <GTOClient user={user} aiLabel={aiLabel} />;
}
