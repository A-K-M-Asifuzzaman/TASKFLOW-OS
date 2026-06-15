import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Sidebar } from "@/components/layout/sidebar";
import { SidebarProvider } from "@/components/providers/sidebar-provider";

interface WorkspaceLayoutProps {
  children: React.ReactNode;
  params: { workspaceId: string };
}

export default async function WorkspaceLayout({ children, params }: WorkspaceLayoutProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const member = await db.workspaceMember.findUnique({
    where: {
      workspaceId_userId: { workspaceId: params.workspaceId, userId: session.user.id },
    },
  });

  if (!member) redirect("/");

  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar workspaceId={params.workspaceId} />
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
