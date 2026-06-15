import { db } from "@/lib/db";
import { assertWorkspaceMember } from "./workspace.service";
import type { CreateProjectInput, UpdateProjectInput } from "@/lib/validations/project";

export async function getWorkspaceProjects(workspaceId: string, userId: string) {
  await assertWorkspaceMember(workspaceId, userId);

  return db.project.findMany({
    where: { workspaceId },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      tasks: { select: { id: true, status: true } },
      _count: { select: { tasks: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProjectById(projectId: string, userId: string) {
  const project = await db.project.findUnique({
    where: { id: projectId },
    include: {
      workspace: {
        include: {
          members: {
            include: { user: { select: { id: true, name: true, image: true } } },
          },
        },
      },
      createdBy: { select: { id: true, name: true, image: true } },
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true, image: true } },
          createdBy: { select: { id: true, name: true, image: true } },
          labels: { include: { label: true } },
          _count: { select: { comments: true, attachments: true, subtasks: true } },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!project) return null;

  const isMember = project.workspace.members.some((m) => m.userId === userId);
  if (!isMember) return null;

  return project;
}

export async function createProject(userId: string, data: CreateProjectInput) {
  await assertWorkspaceMember(data.workspaceId, userId);

  return db.project.create({
    data: {
      name: data.name,
      description: data.description,
      color: data.color,
      status: data.status,
      workspaceId: data.workspaceId,
      createdById: userId,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
    },
    include: {
      createdBy: { select: { id: true, name: true, image: true } },
      _count: { select: { tasks: true } },
    },
  });
}

export async function updateProject(projectId: string, userId: string, data: UpdateProjectInput) {
  await assertProjectAccess(projectId, userId);

  return db.project.update({
    where: { id: projectId },
    data: {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    },
  });
}

export async function deleteProject(projectId: string, userId: string) {
  await assertProjectAccess(projectId, userId);
  return db.project.delete({ where: { id: projectId } });
}

// ─── Guards ───────────────────────────────────────────────────────────────────

export async function assertProjectAccess(projectId: string, userId: string) {
  const project = await db.project.findFirst({
    where: {
      id: projectId,
      workspace: { members: { some: { userId } } },
    },
  });
  if (!project) throw new Error("Project not found or access denied");
  return project;
}
