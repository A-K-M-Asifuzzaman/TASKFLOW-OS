import { db } from "@/lib/db";

interface LogActivityParams {
  action: string;
  taskId?: string;
  projectId?: string;
  userId: string;
  metadata?: Record<string, unknown> | string;
}

export async function logActivity(params: LogActivityParams) {
  return db.taskActivity.create({
    data: {
      action: params.action,
      taskId: params.taskId,
      projectId: params.projectId,
      userId: params.userId,
      metadata: params.metadata ? JSON.stringify(params.metadata) : undefined,
    },
  });
}

export async function getWorkspaceActivity(workspaceId: string, limit = 20) {
  return db.taskActivity.findMany({
    where: {
      OR: [
        { task: { project: { workspaceId } } },
        { project: { workspaceId } },
      ],
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
      task: { select: { id: true, title: true } },
      project: { select: { id: true, name: true, color: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getProjectActivity(projectId: string, limit = 30) {
  return db.taskActivity.findMany({
    where: { projectId },
    include: {
      user: { select: { id: true, name: true, image: true } },
      task: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
