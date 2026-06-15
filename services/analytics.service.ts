import { db } from "@/lib/db";
import { subDays, startOfDay, format } from "date-fns";

export async function getWorkspaceAnalytics(workspaceId: string, userId: string) {
  const [allTasks, projects] = await Promise.all([
    db.task.findMany({
      where: { project: { workspaceId }, parentId: null },
      select: { id: true, status: true, dueDate: true, completedAt: true, projectId: true, createdAt: true },
    }),
    db.project.findMany({
      where: { workspaceId },
      select: { id: true, name: true, color: true, status: true },
    }),
  ]);

  const now = new Date();
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((t) => t.status === "DONE").length;
  const inProgressTasks = allTasks.filter((t) => t.status === "IN_PROGRESS").length;
  const overdueTasks = allTasks.filter(
    (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "DONE"
  ).length;

  const projectStats = projects.map((p) => {
    const projectTasks = allTasks.filter((t) => t.projectId === p.id);
    const completed = projectTasks.filter((t) => t.status === "DONE").length;
    return {
      projectId: p.id,
      projectName: p.name,
      color: p.color,
      total: projectTasks.length,
      completed,
      progress: projectTasks.length > 0 ? Math.round((completed / projectTasks.length) * 100) : 0,
    };
  });

  // Weekly activity: last 7 days
  const weeklyActivity = await Promise.all(
    Array.from({ length: 7 }, (_, i) => {
      const day = subDays(now, 6 - i);
      const start = startOfDay(day);
      const end = new Date(start.getTime() + 86400000);

      const created = allTasks.filter(
        (t) => new Date(t.createdAt) >= start && new Date(t.createdAt) < end
      ).length;
      const completed = allTasks.filter(
        (t) => t.completedAt && new Date(t.completedAt) >= start && new Date(t.completedAt) < end
      ).length;

      return { day: format(day, "EEE"), created, completed };
    })
  );

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    overdueTasks,
    completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    projectStats,
    weeklyActivity,
  };
}
