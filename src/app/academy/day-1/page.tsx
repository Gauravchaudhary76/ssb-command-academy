import { Day1Client } from "@/components/Day1Client";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function Day1Page() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <Day1Client user={user} aiLabel={aiLabel} />;
}
