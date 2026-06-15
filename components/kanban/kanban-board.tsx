"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { KanbanColumn } from "./kanban-column";
import { TaskCard } from "./task-card";
import { CreateTaskDialog } from "./create-task-dialog";
import { Button } from "@/components/ui/button";
import type { TaskWithRelations } from "@/types";

const COLUMNS = [
  { id: "TODO" as const, title: "To Do", color: "bg-slate-400" },
  { id: "IN_PROGRESS" as const, title: "In Progress", color: "bg-blue-500" },
  { id: "IN_REVIEW" as const, title: "In Review", color: "bg-purple-500" },
  { id: "DONE" as const, title: "Done", color: "bg-green-500" },
];

type ColumnId = "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";

interface KanbanBoardProps {
  initialTasks: TaskWithRelations[];
  projectId: string;
  workspaceMembers: { user: { id: string; name: string | null; image: string | null } }[];
}

export function KanbanBoard({ initialTasks, projectId, workspaceMembers }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<TaskWithRelations[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<TaskWithRelations | null>(null);
  const [createDialogColumn, setCreateDialogColumn] = useState<ColumnId | null>(null);

  const queryClient = useQueryClient();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const reorderMutation = useMutation({
    mutationFn: async (updates: { taskId: string; newStatus: string; newOrder: number }[]) => {
      const res = await fetch("/api/tasks/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, updates }),
      });
      if (!res.ok) throw new Error("Failed to reorder tasks");
    },
    onError: () => {
      // Revert to initial on error
      setTasks(initialTasks);
    },
  });

  const getTasksByColumn = useCallback(
    (columnId: ColumnId) =>
      tasks.filter((t) => t.status === columnId).sort((a, b) => a.order - b.order),
    [tasks]
  );

  const onDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    // Dragging over a column (not a task)
    const overColumn = COLUMNS.find((c) => c.id === over.id);
    if (overColumn && activeTask.status !== overColumn.id) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === activeTask.id ? { ...t, status: overColumn.id } : t
        )
      );
      return;
    }

    // Dragging over another task
    const overTask = tasks.find((t) => t.id === over.id);
    if (!overTask) return;

    if (activeTask.status !== overTask.status) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === activeTask.id ? { ...t, status: overTask.status } : t
        )
      );
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const overColumn = COLUMNS.find((c) => c.id === over.id);
    const overTask = tasks.find((t) => t.id === over.id);

    const targetStatus = overColumn?.id ?? overTask?.status ?? activeTask.status;

    setTasks((prev) => {
      const columnTasks = prev
        .filter((t) => t.status === targetStatus)
        .sort((a, b) => a.order - b.order);

      const activeIdx = columnTasks.findIndex((t) => t.id === activeTask.id);
      const overIdx = overTask ? columnTasks.findIndex((t) => t.id === overTask.id) : columnTasks.length;

      let reordered = [...columnTasks];
      if (activeTask.status !== targetStatus) {
        const withNewStatus = { ...activeTask, status: targetStatus as ColumnId };
        reordered = [...columnTasks.slice(0, overIdx), withNewStatus, ...columnTasks.slice(overIdx)];
      } else if (activeIdx !== -1 && overIdx !== -1) {
        reordered = arrayMove(columnTasks, activeIdx, overIdx);
      }

      const updates: { taskId: string; newStatus: string; newOrder: number }[] = [];
      const reassigned = reordered.map((t, i) => {
        updates.push({ taskId: t.id, newStatus: targetStatus, newOrder: i + 1 });
        return { ...t, status: targetStatus as ColumnId, order: i + 1 };
      });

      reorderMutation.mutate(updates);

      return prev
        .filter((t) => t.status !== targetStatus || !reassigned.find((r) => r.id === t.id))
        .concat(reassigned)
        .map((t) => (t.id === activeTask.id && t.status !== targetStatus ? { ...t, status: targetStatus as ColumnId } : t));
    });
  };

  const handleTaskCreated = (newTask: TaskWithRelations) => {
    setTasks((prev) => [...prev, newTask]);
    queryClient.invalidateQueries({ queryKey: ["project", projectId] });
  };

  const handleTaskUpdated = (updatedTask: TaskWithRelations) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleTaskDeleted = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex h-full gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={getTasksByColumn(column.id)}
              onTaskUpdated={handleTaskUpdated}
              onTaskDeleted={handleTaskDeleted}
              workspaceMembers={workspaceMembers}
              onAddTask={() => setCreateDialogColumn(column.id)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <TaskCard
              task={activeTask}
              isDragging
              onTaskUpdated={() => {}}
              onTaskDeleted={() => {}}
              workspaceMembers={workspaceMembers}
            />
          )}
        </DragOverlay>
      </DndContext>

      {createDialogColumn && (
        <CreateTaskDialog
          open={!!createDialogColumn}
          onOpenChange={(open) => !open && setCreateDialogColumn(null)}
          projectId={projectId}
          defaultStatus={createDialogColumn}
          workspaceMembers={workspaceMembers}
          onTaskCreated={handleTaskCreated}
        />
      )}
    </>
  );
}
