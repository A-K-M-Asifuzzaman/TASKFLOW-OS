import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { LandingPage } from "@/components/landing/landing-page";

export default async function RootPage() {
  const session = await getAuth();

  if (session) {
    const membership = await db.workspaceMember.findFirst({
      where: { userId: session.user.id },
      orderBy: { joinedAt: "asc" },
      select: { workspaceId: true },
    });
    if (!membership) redirect("/onboarding/workspace");
    redirect(`/workspace/${membership.workspaceId}`);
  }

  return <LandingPage />;
}
