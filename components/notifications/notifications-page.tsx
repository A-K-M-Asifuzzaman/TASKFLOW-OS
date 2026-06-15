"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Check, Trash2, CheckSquare, UserPlus, MessageSquare, AtSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatRelativeTime } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  taskId: string | null;
  task: { id: string; title: string; projectId: string } | null;
  createdAt: Date;
}

interface NotificationsPageProps {
  notifData: {
    notifications: Notification[];
    unreadCount: number;
  };
  workspaceId?: string;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  TASK_ASSIGNED: CheckSquare,
  TASK_COMPLETED: CheckSquare,
  TASK_COMMENT: MessageSquare,
  TASK_MENTION: AtSign,
  WORKSPACE_INVITE: UserPlus,
};

const TYPE_COLORS: Record<string, string> = {
  TASK_ASSIGNED: "text-blue-500",
  TASK_COMPLETED: "text-green-500",
  TASK_COMMENT: "text-amber-500",
  TASK_MENTION: "text-purple-500",
  WORKSPACE_INVITE: "text-indigo-500",
};

export function NotificationsPage({ notifData, workspaceId }: NotificationsPageProps) {
  const [notifications, setNotifications] = useState(notifData.notifications);
  const [unreadCount, setUnreadCount] = useState(notifData.unreadCount);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const markRead = async (id: string) => {
    await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [id] }) });
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const deleteNotification = async (id: string) => {
    await fetch(`/api/notifications?id=${id}`, { method: "DELETE" });
    const deleted = notifications.find((n) => n.id === id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (deleted && !deleted.read) setUnreadCount((c) => Math.max(0, c - 1));
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="border-b bg-card px-4 md:px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead} className="gap-2">
            <Check className="h-4 w-4" />
            Mark all read
          </Button>
        )}
      </div>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bell className="h-12 w-12 text-muted-foreground/30 mb-4" />
            <h3 className="font-semibold">All caught up!</h3>
            <p className="text-sm text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          <div className="max-w-2xl space-y-2">
            {notifications.map((n) => {
              const Icon = TYPE_ICONS[n.type] ?? Bell;
              const iconColor = TYPE_COLORS[n.type] ?? "text-muted-foreground";
              const viewHref = n.task?.projectId
                ? `/workspace/${workspaceId}/projects/${n.task.projectId}`
                : n.type === "WORKSPACE_INVITE"
                ? `/workspace/${workspaceId}/members`
                : null;

              return (
                <Card
                  key={n.id}
                  className={cn("border-0 shadow-sm transition-colors", !n.read && "bg-primary/5")}
                >
                  <CardContent className="flex items-start gap-3 p-4">
                    <div className={cn("mt-0.5 shrink-0", iconColor)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm", !n.read && "font-semibold")}>{n.title}</p>
                      <p className="text-sm text-muted-foreground">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatRelativeTime(n.createdAt)}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {viewHref && (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          onClick={() => { if (!n.read) markRead(n.id); }}
                        >
                          <Link href={viewHref}>View</Link>
                        </Button>
                      )}
                      {!n.read && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Mark as read"
                          onClick={() => markRead(n.id)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteNotification(n.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
