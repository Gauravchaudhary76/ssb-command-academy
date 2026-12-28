import { ProfileClient } from "@/components/ProfileClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <ProfileClient user={user} aiLabel={aiLabel} />;
}
