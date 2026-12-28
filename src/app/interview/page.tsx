import { InterviewSimulatorClient } from "@/components/InterviewSimulatorClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function InterviewPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <InterviewSimulatorClient user={user} aiLabel={aiLabel} />;
}
