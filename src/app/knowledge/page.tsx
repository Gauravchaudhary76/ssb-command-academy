import { KnowledgeClient } from "@/components/KnowledgeClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function KnowledgePage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <KnowledgeClient user={user} aiLabel={aiLabel} />;
}
