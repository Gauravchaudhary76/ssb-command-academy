import { GTOClient } from "@/components/GTOClient";
import { getPageSession } from "@/lib/page-auth";
import { redirect } from "next/navigation";

export default async function GTOPage() {
  const { user, aiLabel } = await getPageSession();
  if (!user) redirect("/");
  return <GTOClient user={user} aiLabel={aiLabel} />;
}
