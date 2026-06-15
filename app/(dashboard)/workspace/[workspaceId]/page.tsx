import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Header } from "@/components/layout/header";
import { DashboardStats } from "@/components/dashboard/stats-cards";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { ProjectProgress } from "@/components/dashboard/project-progress";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { getWorkspaceAnalytics } from "@/services/analytics.service";
import { getWorkspaceActivity } from "@/services/activity.service";

export const metadata: Metadata = { title: "Dashboard" };

interface PageProps { params: { workspaceId: string } }

export default async function WorkspaceDashboardPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const [analytics, activity, workspace] = await Promise.all([
    getWorkspaceAnalytics(params.workspaceId, session.user.id),
    getWorkspaceActivity(params.workspaceId, 10),
    db.workspace.findUnique({ where: { id: params.workspaceId }, select: { name: true } }),
  ]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title={`${workspace?.name ?? "Workspace"} Dashboard`} />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <DashboardStats analytics={analytics} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <ActivityChart data={analytics.weeklyActivity} />
            <ProjectProgress projects={analytics.projectStats} workspaceId={params.workspaceId} />
          </div>
          <div>
            <RecentActivity activities={activity} />
          </div>
        </div>
      </main>
    </div>
  );
}
