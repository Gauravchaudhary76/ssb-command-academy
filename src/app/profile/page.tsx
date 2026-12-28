import { ProfileClient } from "@/components/ProfileClient";
import { PageAuthGate } from "@/components/PageAuthGate";
import { getPageSession } from "@/lib/page-auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) return <PageAuthGate />;
  return <ProfileClient user={user} aiLabel={aiLabel} />;
}
