import { StudyPlanClient } from "@/components/StudyPlanClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function StudyPlanPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) {
    redirect("/");
  }
  return <StudyPlanClient user={user} aiLabel={aiLabel} />;
}
