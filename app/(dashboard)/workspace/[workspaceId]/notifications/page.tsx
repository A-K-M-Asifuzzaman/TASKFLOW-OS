import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getUserNotifications } from "@/services/notification.service";
import { NotificationsPage } from "@/components/notifications/notifications-page";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsRoute({ params }: { params: { workspaceId: string } }) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const notifData = await getUserNotifications(session.user.id, 1, 50);

  return <NotificationsPage notifData={notifData} workspaceId={params.workspaceId} />;
}
