import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { MyTasksView } from "@/components/tasks/my-tasks-view";

export const metadata: Metadata = { title: "My Tasks" };

interface PageProps { params: { workspaceId: string } }

export default async function MyTasksPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const tasks = await db.task.findMany({
    where: {
      assigneeId: session.user.id,
      project: { workspaceId: params.workspaceId },
      parentId: null,
    },
    include: {
      assignee: { select: { id: true, name: true, email: true, image: true } },
      createdBy: { select: { id: true, name: true, image: true } },
      project: { select: { id: true, name: true, color: true } },
      labels: { include: { label: true } },
      attachments: true,
      subtasks: { select: { id: true, title: true, status: true } },
      _count: { select: { comments: true } },
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
  });

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="My Tasks" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <MyTasksView tasks={tasks as any} workspaceId={params.workspaceId} />
      </main>
    </div>
  );
}
