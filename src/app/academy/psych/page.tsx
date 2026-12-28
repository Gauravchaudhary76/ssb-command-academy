import { PsychClient } from "@/components/PsychClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function PsychPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <PsychClient user={user} aiLabel={aiLabel} />;
}
