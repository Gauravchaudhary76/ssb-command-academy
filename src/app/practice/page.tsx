import { PracticeHubClient } from "@/components/PracticeHubClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function PracticePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <PracticeHubClient user={user} aiLabel={aiLabel} />;
}
