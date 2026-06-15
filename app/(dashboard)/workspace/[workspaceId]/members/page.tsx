import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getWorkspaceById } from "@/services/workspace.service";
import { Header } from "@/components/layout/header";
import { MembersTable } from "@/components/workspace/members-table";

export const metadata: Metadata = { title: "Members" };

interface PageProps { params: { workspaceId: string } }

export default async function MembersPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const workspace = await getWorkspaceById(params.workspaceId, session.user.id);
  if (!workspace) redirect("/");

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Members" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <MembersTable
          workspace={workspace as any}
          currentUserId={session.user.id}
        />
      </main>
    </div>
  );
}
