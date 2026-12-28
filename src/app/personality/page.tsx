import { PersonalityLabClient } from "@/components/PersonalityLabClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function PersonalityPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <PersonalityLabClient user={user} aiLabel={aiLabel} />;
}
