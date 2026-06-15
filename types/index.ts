import type {
  User,
  Workspace,
  WorkspaceMember,
  Project,
  Task,
  TaskComment,
  TaskActivity,
  Notification,
  Attachment,
  Label,
} from "@prisma/client";

// ─── Extended types with relations ────────────────────────────────────────────

export type WorkspaceWithMembers = Workspace & {
  members: (WorkspaceMember & { user: Pick<User, "id" | "name" | "email" | "image"> })[];
  owner: Pick<User, "id" | "name" | "email" | "image">;
};

export type ProjectWithStats = Project & {
  tasks: Pick<Task, "id" | "status">[];
  createdBy: Pick<User, "id" | "name" | "image">;
};

export type TaskWithRelations = Task & {
  assignee: Pick<User, "id" | "name" | "email" | "image"> | null;
  createdBy: Pick<User, "id" | "name" | "image">;
  project: Pick<Project, "id" | "name" | "color">;
  comments: (TaskComment & { author: Pick<User, "id" | "name" | "image"> })[];
  attachments: Attachment[];
  labels: { label: Label }[];
  subtasks: Pick<Task, "id" | "title" | "status">[];
};

export type NotificationWithActor = Notification & {
  actor?: Pick<User, "id" | "name" | "image"> | null;
};

export type ActivityWithUser = TaskActivity & {
  user: Pick<User, "id" | "name" | "image">;
};

// ─── API Response types ───────────────────────────────────────────────────────

export type ApiResponse<T> = {
  data: T;
  message?: string;
};

export type ApiError = {
  error: string;
  details?: Record<string, string[]>;
};

// ─── Kanban ───────────────────────────────────────────────────────────────────

export type KanbanColumn = {
  id: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  title: string;
  tasks: TaskWithRelations[];
};

// ─── Dashboard analytics ──────────────────────────────────────────────────────

export type WorkspaceAnalytics = {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  projectStats: {
    projectId: string;
    projectName: string;
    color: string;
    total: number;
    completed: number;
    progress: number;
  }[];
  weeklyActivity: { day: string; completed: number; created: number }[];
};

// ─── Next Auth extension ──────────────────────────────────────────────────────

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
