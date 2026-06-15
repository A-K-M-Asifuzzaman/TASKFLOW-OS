"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { CalendarDays, ArrowUpRight, CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn, PRIORITY_CONFIG, STATUS_CONFIG, isOverdue } from "@/lib/utils";
import { TaskDetailModal } from "./task-detail-modal";
import type { TaskWithRelations } from "@/types";

interface MyTasksViewProps {
  tasks: TaskWithRelations[];
  workspaceId: string;
}

const GROUP_BY_STATUS = ["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] as const;

export function MyTasksView({ tasks: initialTasks, workspaceId }: MyTasksViewProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleTaskUpdated = (updated: TaskWithRelations) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleTaskDeleted = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setSelectedTaskId(null);
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <CheckSquare className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <h3 className="font-semibold text-lg">No tasks assigned to you</h3>
        <p className="text-sm text-muted-foreground">Tasks assigned to you will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-semibold">My Tasks</h2>
        <p className="text-sm text-muted-foreground">{tasks.filter((t) => t.status !== "DONE").length} open tasks</p>
      </div>

      {GROUP_BY_STATUS.map((status) => {
        const statusTasks = tasks.filter((t) => t.status === status);
        if (statusTasks.length === 0) return null;
        const statusConfig = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.TODO;

        return (
          <div key={status}>
            <div className="flex items-center gap-2 mb-3">
              <span className={cn("text-sm font-semibold", statusConfig.color)}>{statusConfig.label}</span>
              <span className="text-xs text-muted-foreground">({statusTasks.length})</span>
            </div>
            <div className="space-y-2">
              {statusTasks.map((task) => {
                const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.MEDIUM;
                const overdue = isOverdue(task.dueDate);
                return (
                  <Card
                    key={task.id}
                    className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => setSelectedTaskId(task.id)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="flex-1 min-w-0">
                        <p className={cn("text-sm font-medium truncate", task.status === "DONE" && "line-through text-muted-foreground")}>
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className="text-xs font-medium"
                            style={{ color: task.project?.color ?? "#6366f1" }}
                          >
                            {task.project?.name}
                          </span>
                          {task.dueDate && (
                            <span className={cn("flex items-center gap-1 text-xs", overdue ? "text-destructive font-medium" : "text-muted-foreground")}>
                              <CalendarDays className="h-3 w-3" />
                              {format(new Date(task.dueDate), "MMM d")}
                              {overdue && " (overdue)"}
                            </span>
                          )}
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn("border-0 text-xs", priority.color, priority.bg)}
                      >
                        {priority.label}
                      </Badge>
                      <Link
                        href={`/workspace/${workspaceId}/projects/${task.project?.id}`}
                        className="text-muted-foreground hover:text-foreground"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          open={!!selectedTaskId}
          onOpenChange={(open) => !open && setSelectedTaskId(null)}
          onTaskUpdated={handleTaskUpdated}
          onTaskDeleted={handleTaskDeleted}
          workspaceMembers={[]}
        />
      )}
    </div>
  );
}
