import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getProjectById } from "@/services/project.service";
import { Header } from "@/components/layout/header";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { ProjectHeader } from "@/components/projects/project-header";

export const metadata: Metadata = { title: "Project Board" };

interface PageProps { params: { workspaceId: string; projectId: string } }

export default async function ProjectKanbanPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const project = await getProjectById(params.projectId, session.user.id);
  if (!project) notFound();

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header />
      <ProjectHeader project={project} workspaceId={params.workspaceId} />
      <main className="flex-1 overflow-hidden p-4 md:p-6">
        <KanbanBoard
          initialTasks={project.tasks as any}
          projectId={params.projectId}
          workspaceMembers={project.workspace.members}
        />
      </main>
    </div>
  );
}
