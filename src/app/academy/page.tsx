import { AcademyOverviewClient } from "@/components/AcademyOverviewClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function AcademyPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <AcademyOverviewClient user={user} aiLabel={aiLabel} />;
}
