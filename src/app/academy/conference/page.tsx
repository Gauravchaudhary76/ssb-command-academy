import { ConferenceClient } from "@/components/ConferenceClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function ConferencePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <ConferenceClient user={user} aiLabel={aiLabel} />;
}
