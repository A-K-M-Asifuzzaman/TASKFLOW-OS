"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  CalendarDays, Flag, User, Loader2, Send, Paperclip, Trash2,
} from "lucide-react";
import { updateTaskSchema, type UpdateTaskInput, createCommentSchema } from "@/lib/validations/task";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn, PRIORITY_CONFIG, STATUS_CONFIG, getInitials, formatRelativeTime, isOverdue } from "@/lib/utils";
import type { TaskWithRelations } from "@/types";

interface TaskDetailModalProps {
  taskId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated: (task: TaskWithRelations) => void;
  onTaskDeleted: (taskId: string) => void;
  workspaceMembers: { user: { id: string; name: string | null; image: string | null } }[];
}

export function TaskDetailModal({
  taskId,
  open,
  onOpenChange,
  onTaskUpdated,
  onTaskDeleted,
  workspaceMembers,
}: TaskDetailModalProps) {
  const [task, setTask] = useState<TaskWithRelations | null>(null);
  const [loading, setLoading] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`/api/tasks/${taskId}`)
      .then((r) => r.json())
      .then(({ data }) => setTask(data))
      .finally(() => setLoading(false));
  }, [taskId, open]);

  const handleFieldUpdate = async (field: string, value: unknown) => {
    if (!task) return;
    setSaving(true);
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (res.ok) {
      const { data } = await res.json();
      setTask(data);
      onTaskUpdated(data);
    }
    setSaving(false);
  };

  const handleAddComment = async () => {
    if (!commentContent.trim() || !task) return;
    setSubmittingComment(true);
    const res = await fetch(`/api/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentContent }),
    });
    if (res.ok) {
      const { data: comment } = await res.json();
      setTask((prev) => prev ? { ...prev, comments: [...(prev.comments ?? []), comment] } : prev);
      setCommentContent("");
    }
    setSubmittingComment(false);
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    if (res.ok) {
      onTaskDeleted(taskId);
      onOpenChange(false);
    }
  };

  if (!task && !loading) return null;

  const priority = task ? (PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG] ?? PRIORITY_CONFIG.MEDIUM) : null;
  const status = task ? (STATUS_CONFIG[task.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.TODO) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0 gap-0" aria-describedby={undefined}>
        {loading || !task ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="flex flex-col h-full max-h-[90vh]">
            {/* Header */}
            <DialogHeader className="px-6 pt-6 pb-4 border-b">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <input
                    defaultValue={task.title}
                    onBlur={(e) => {
                      if (e.target.value !== task.title) handleFieldUpdate("title", e.target.value);
                    }}
                    className="w-full text-lg font-semibold bg-transparent border-0 outline-none focus:ring-0 p-0 placeholder:text-muted-foreground"
                    placeholder="Task title"
                  />
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      in <span className="font-medium">{task.project?.name}</span>
                    </span>
                    {saving && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive shrink-0"
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </DialogHeader>

            <ScrollArea className="flex-1">
              <div className="px-6 py-4 space-y-5">
                {/* Meta fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Flag className="h-3 w-3" /> Status
                    </Label>
                    <Select
                      defaultValue={task.status}
                      onValueChange={(v) => handleFieldUpdate("status", v)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Flag className="h-3 w-3" /> Priority
                    </Label>
                    <Select
                      defaultValue={task.priority}
                      onValueChange={(v) => handleFieldUpdate("priority", v)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <User className="h-3 w-3" /> Assignee
                    </Label>
                    <Select
                      defaultValue={task.assigneeId ?? "unassigned"}
                      onValueChange={(v) => handleFieldUpdate("assigneeId", v === "unassigned" ? null : v)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Unassigned" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        {workspaceMembers.map(({ user }) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name ?? "Unknown"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <CalendarDays className="h-3 w-3" /> Due Date
                    </Label>
                    <Input
                      type="date"
                      className="h-8 text-xs"
                      defaultValue={task.dueDate ? format(new Date(task.dueDate), "yyyy-MM-dd") : ""}
                      onBlur={(e) => handleFieldUpdate("dueDate", e.target.value ? new Date(e.target.value).toISOString() : null)}
                    />
                  </div>
                </div>

                <Separator />

                {/* Description */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Description</Label>
                  <Textarea
                    defaultValue={task.description ?? ""}
                    placeholder="Add a description..."
                    rows={4}
                    className="text-sm resize-none"
                    onBlur={(e) => {
                      if (e.target.value !== (task.description ?? "")) {
                        handleFieldUpdate("description", e.target.value);
                      }
                    }}
                  />
                </div>

                <Separator />

                {/* Comments */}
                <div className="space-y-3">
                  <Label className="text-xs text-muted-foreground">
                    Comments ({task.comments?.length ?? 0})
                  </Label>

                  <div className="space-y-3">
                    {task.comments?.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <Avatar className="h-7 w-7 shrink-0">
                          <AvatarImage src={comment.author.image ?? ""} />
                          <AvatarFallback className="text-[10px]">
                            {getInitials(comment.author.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 rounded-lg bg-muted px-3 py-2">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium">{comment.author.name}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatRelativeTime(comment.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add comment */}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a comment..."
                      value={commentContent}
                      onChange={(e) => setCommentContent(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleAddComment();
                        }
                      }}
                      className="flex-1 text-sm"
                    />
                    <Button
                      size="icon"
                      onClick={handleAddComment}
                      disabled={!commentContent.trim() || submittingComment}
                    >
                      {submittingComment ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
