import { z } from "zod";

const dueDateField = z.preprocess((val) => {
  if (!val || val === "") return null;
  if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    return new Date(val + "T00:00:00.000Z").toISOString();
  }
  return val;
}, z.string().datetime().nullable().optional());

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: dueDateField,
  projectId: z.string().cuid(),
  assigneeId: z.string().cuid().optional().nullable(),
  parentId: z.string().cuid().optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.omit({ projectId: true }).partial();

export const reorderTaskSchema = z.object({
  taskId: z.string().cuid(),
  newStatus: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]),
  newOrder: z.number(),
});

export const createCommentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(2000),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ReorderTaskInput = z.infer<typeof reorderTaskSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
