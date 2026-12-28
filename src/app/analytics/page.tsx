import { AnalyticsClient } from "@/components/AnalyticsClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function AnalyticsPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <AnalyticsClient user={user} aiLabel={aiLabel} />;
}
