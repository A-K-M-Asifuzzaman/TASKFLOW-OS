import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getWorkspaceProjects } from "@/services/project.service";
import { Header } from "@/components/layout/header";
import { ProjectsGrid } from "@/components/projects/projects-grid";

export const metadata: Metadata = { title: "Projects" };

interface PageProps { params: { workspaceId: string } }

export default async function ProjectsPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const projects = await getWorkspaceProjects(params.workspaceId, session.user.id);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Projects" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <ProjectsGrid projects={projects} workspaceId={params.workspaceId} />
      </main>
    </div>
  );
}
