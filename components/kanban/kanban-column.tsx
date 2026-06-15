"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskCard } from "./task-card";
import type { TaskWithRelations } from "@/types";

interface Column {
  id: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
  title: string;
  color: string;
}

interface KanbanColumnProps {
  column: Column;
  tasks: TaskWithRelations[];
  onTaskUpdated: (task: TaskWithRelations) => void;
  onTaskDeleted: (taskId: string) => void;
  onAddTask: () => void;
  workspaceMembers: { user: { id: string; name: string | null; image: string | null } }[];
}

export function KanbanColumn({
  column,
  tasks,
  onTaskUpdated,
  onTaskDeleted,
  onAddTask,
  workspaceMembers,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      className={cn(
        "flex flex-col w-[280px] md:w-72 shrink-0 rounded-xl bg-muted/40 transition-colors",
        isOver && "bg-primary/5 ring-2 ring-primary ring-offset-2 ring-offset-background"
      )}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-3">
        <div className="flex items-center gap-2">
          <div className={cn("h-2 w-2 rounded-full", column.color)} />
          <span className="font-semibold text-sm">{column.title}</span>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
            {tasks.length}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          onClick={onAddTask}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Task list */}
      <ScrollArea className="flex-1 px-2 pb-2">
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div ref={setNodeRef} className="flex flex-col gap-2 min-h-[120px]">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onTaskUpdated={onTaskUpdated}
                onTaskDeleted={onTaskDeleted}
                workspaceMembers={workspaceMembers}
              />
            ))}
            {tasks.length === 0 && (
              <div className="flex items-center justify-center h-20 rounded-lg border-2 border-dashed border-border/50 text-xs text-muted-foreground">
                Drop tasks here
              </div>
            )}
          </div>
        </SortableContext>
      </ScrollArea>

      {/* Add task button at bottom */}
      <div className="p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
          onClick={onAddTask}
        >
          <Plus className="h-4 w-4" />
          Add task
        </Button>
      </div>
    </div>
  );
}
