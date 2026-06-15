import { db } from "@/lib/db";
import { assertProjectAccess } from "./project.service";
import { logActivity } from "./activity.service";
import { createNotification } from "./notification.service";
import type { CreateTaskInput, UpdateTaskInput } from "@/lib/validations/task";

const TASK_INCLUDE = {
  assignee: { select: { id: true, name: true, email: true, image: true } },
  createdBy: { select: { id: true, name: true, image: true } },
  project: { select: { id: true, name: true, color: true } },
  labels: { include: { label: true } },
  attachments: true,
  subtasks: { select: { id: true, title: true, status: true }, orderBy: { order: "asc" as const } },
  _count: { select: { comments: true } },
} as const;

export async function getProjectTasks(projectId: string, userId: string) {
  await assertProjectAccess(projectId, userId);

  return db.task.findMany({
    where: { projectId, parentId: null },
    include: TASK_INCLUDE,
    orderBy: [{ status: "asc" }, { order: "asc" }],
  });
}

export async function getTaskById(taskId: string, userId: string) {
  const task = await db.task.findFirst({
    where: {
      id: taskId,
      project: { workspace: { members: { some: { userId } } } },
    },
    include: {
      ...TASK_INCLUDE,
      comments: {
        include: { author: { select: { id: true, name: true, email: true, image: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  return task;
}

export async function createTask(userId: string, data: CreateTaskInput) {
  await assertProjectAccess(data.projectId, userId);

  // Place at end of the status column
  const maxOrder = await db.task.aggregate({
    where: { projectId: data.projectId, status: data.status },
    _max: { order: true },
  });

  const task = await db.task.create({
    data: {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      projectId: data.projectId,
      assigneeId: data.assigneeId,
      createdById: userId,
      parentId: data.parentId,
      order: (maxOrder._max.order ?? 0) + 1,
    },
    include: TASK_INCLUDE,
  });

  await logActivity({
    action: "created task",
    taskId: task.id,
    projectId: data.projectId,
    userId,
  });

  if (data.assigneeId && data.assigneeId !== userId) {
    await createNotification({
      type: "TASK_ASSIGNED",
      title: "Task assigned to you",
      message: `You were assigned to "${task.title}"`,
      userId: data.assigneeId,
      taskId: task.id,
      actorId: userId,
    });
  }

  return task;
}

export async function updateTask(taskId: string, userId: string, data: UpdateTaskInput) {
  const existing = await db.task.findFirst({
    where: {
      id: taskId,
      project: { workspace: { members: { some: { userId } } } },
    },
  });
  if (!existing) throw new Error("Task not found or access denied");

  const updates: Record<string, unknown> = { ...data };
  if (data.dueDate !== undefined) {
    updates.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }
  if (data.status === "DONE" && existing.status !== "DONE") {
    updates.completedAt = new Date();
  }
  if (data.status && data.status !== "DONE") {
    updates.completedAt = null;
  }

  const task = await db.task.update({
    where: { id: taskId },
    data: updates,
    include: TASK_INCLUDE,
  });

  if (data.status && data.status !== existing.status) {
    await logActivity({
      action: `changed status to ${data.status}`,
      taskId,
      projectId: existing.projectId,
      userId,
      metadata: JSON.stringify({ from: existing.status, to: data.status }),
    });
  }

  if (data.assigneeId && data.assigneeId !== existing.assigneeId && data.assigneeId !== userId) {
    await createNotification({
      type: "TASK_ASSIGNED",
      title: "Task assigned to you",
      message: `You were assigned to "${task.title}"`,
      userId: data.assigneeId,
      taskId,
      actorId: userId,
    });
  }

  return task;
}

export async function deleteTask(taskId: string, userId: string) {
  const task = await db.task.findFirst({
    where: {
      id: taskId,
      project: { workspace: { members: { some: { userId } } } },
    },
  });
  if (!task) throw new Error("Task not found or access denied");

  await db.task.delete({ where: { id: taskId } });
}

export async function reorderTasks(
  projectId: string,
  userId: string,
  updates: { taskId: string; newStatus: string; newOrder: number }[]
) {
  await assertProjectAccess(projectId, userId);

  await db.$transaction(
    updates.map(({ taskId, newStatus, newOrder }) =>
      db.task.update({
        where: { id: taskId },
        data: {
          status: newStatus as any,
          order: newOrder,
          completedAt: newStatus === "DONE" ? new Date() : null,
        },
      })
    )
  );
}

export async function addComment(taskId: string, userId: string, content: string) {
  const task = await db.task.findFirst({
    where: {
      id: taskId,
      project: { workspace: { members: { some: { userId } } } },
    },
  });
  if (!task) throw new Error("Task not found or access denied");

  const comment = await db.taskComment.create({
    data: { taskId, authorId: userId, content },
    include: { author: { select: { id: true, name: true, email: true, image: true } } },
  });

  await logActivity({ action: "added a comment", taskId, projectId: task.projectId, userId });

  if (task.assigneeId && task.assigneeId !== userId) {
    await createNotification({
      type: "TASK_COMMENT",
      title: "New comment on your task",
      message: `Someone commented on "${task.title}"`,
      userId: task.assigneeId,
      taskId,
      actorId: userId,
    });
  }

  return comment;
}
