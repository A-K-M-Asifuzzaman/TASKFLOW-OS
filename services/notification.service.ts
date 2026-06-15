import { db } from "@/lib/db";
interface CreateNotificationParams {
  type: string;
  title: string;
  message: string;
  userId: string;
  taskId?: string;
  actorId?: string;
  metadata?: Record<string, unknown>;
}

export async function createNotification(params: CreateNotificationParams) {
  const { metadata, ...rest } = params;
  return db.notification.create({
    data: { ...rest, metadata: metadata ? JSON.stringify(metadata) : undefined },
  });
}

export async function getUserNotifications(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const [notifications, total, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId },
      include: {
        task: { select: { id: true, title: true, projectId: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.notification.count({ where: { userId } }),
    db.notification.count({ where: { userId, read: false } }),
  ]);

  return { notifications, total, unreadCount, page, limit };
}

export async function markNotificationsRead(userId: string, notificationIds?: string[]) {
  return db.notification.updateMany({
    where: {
      userId,
      ...(notificationIds ? { id: { in: notificationIds } } : { read: false }),
    },
    data: { read: true },
  });
}

export async function deleteNotification(notificationId: string, userId: string) {
  return db.notification.deleteMany({
    where: { id: notificationId, userId },
  });
}
