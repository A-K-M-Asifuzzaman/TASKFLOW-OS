"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import {
  CalendarDays,
  MessageSquare,
  Paperclip,
  MoreHorizontal,
  Pencil,
  Trash2,
  GripVertical,
} from "lucide-react";
import { cn, PRIORITY_CONFIG, isOverdue } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { getInitials } from "@/lib/utils";
import type { TaskWithRelations } from "@/types";

interface TaskCardProps {
  task: TaskWithRelations;
  isDragging?: boolean;
  onTaskUpdated: (task: TaskWithRelations) => void;
  onTaskDeleted: (taskId: string) => void;
  workspaceMembers: { user: { id: string; name: string | null; image: string | null } }[];
}

export function TaskCard({
  task,
  isDragging,
  onTaskUpdated,
  onTaskDeleted,
  workspaceMembers,
}: TaskCardProps) {
  const [detailOpen, setDetailOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.MEDIUM;
  const overdue = isOverdue(task.dueDate);
  const commentCount = (task as any)._count?.comments ?? task.comments?.length ?? 0;
  const attachmentCount = task.attachments?.length ?? 0;

  const handleDelete = async () => {
    const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
    if (res.ok) onTaskDeleted(task.id);
  };

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "group relative rounded-lg border bg-card p-3 shadow-sm transition-all cursor-pointer hover:shadow-md hover:border-primary/20",
          (isDragging || isSortableDragging) && "opacity-40 shadow-xl rotate-1",
        )}
        onClick={() => setDetailOpen(true)}
      >
        {/* Drag handle */}
        <div
          className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>

        {/* Actions menu */}
        <div
          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setDetailOpen(true)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit task
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={handleDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Labels */}
        {task.labels?.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
            {task.labels.map(({ label }) => (
              <span
                key={label.id}
                className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium text-white"
                style={{ backgroundColor: label.color }}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <p className={cn("text-sm font-medium leading-snug pr-6", task.status === "DONE" && "line-through text-muted-foreground")}>
          {task.title}
        </p>

        {/* Meta row */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5 py-0", priority.color, priority.bg, "border-0")}
            >
              {priority.label}
            </Badge>
            {task.dueDate && (
              <span
                className={cn(
                  "flex items-center gap-1 text-[10px]",
                  overdue ? "text-destructive font-medium" : "text-muted-foreground"
                )}
              >
                <CalendarDays className="h-3 w-3" />
                {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {commentCount > 0 && (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <MessageSquare className="h-3 w-3" />
                {commentCount}
              </span>
            )}
            {attachmentCount > 0 && (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Paperclip className="h-3 w-3" />
                {attachmentCount}
              </span>
            )}
            {task.assignee && (
              <Avatar className="h-6 w-6">
                <AvatarImage src={task.assignee.image ?? ""} />
                <AvatarFallback className="text-[10px]">
                  {getInitials(task.assignee.name)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        </div>
      </div>

      <TaskDetailModal
        taskId={task.id}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onTaskUpdated={onTaskUpdated}
        onTaskDeleted={onTaskDeleted}
        workspaceMembers={workspaceMembers}
      />
    </>
  );
}
