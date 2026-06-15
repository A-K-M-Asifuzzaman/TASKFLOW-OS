import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getWorkspaceAnalytics } from "@/services/analytics.service";
import { Header } from "@/components/layout/header";
import { DashboardStats } from "@/components/dashboard/stats-cards";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { ProjectProgress } from "@/components/dashboard/project-progress";

export const metadata: Metadata = { title: "Analytics" };

interface PageProps { params: { workspaceId: string } }

export default async function AnalyticsPage({ params }: PageProps) {
  const session = await getAuth();
  if (!session) redirect("/login");

  const analytics = await getWorkspaceAnalytics(params.workspaceId, session.user.id);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Analytics" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        <DashboardStats analytics={analytics} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ActivityChart data={analytics.weeklyActivity} />
          <ProjectProgress projects={analytics.projectStats} workspaceId={params.workspaceId} />
        </div>
      </main>
    </div>
  );
}
