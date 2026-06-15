import { CheckCircle2, Clock, AlertCircle, BarChart3, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkspaceAnalytics } from "@/types";

interface DashboardStatsProps {
  analytics: WorkspaceAnalytics;
}

export function DashboardStats({ analytics }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Tasks",
      value: analytics.totalTasks,
      icon: BarChart3,
      description: `${analytics.inProgressTasks} in progress`,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      title: "Completed",
      value: analytics.completedTasks,
      icon: CheckCircle2,
      description: `${analytics.completionRate}% completion rate`,
      color: "text-green-600",
      bg: "bg-green-50 dark:bg-green-900/20",
    },
    {
      title: "In Progress",
      value: analytics.inProgressTasks,
      icon: Clock,
      description: "Tasks being worked on",
      color: "text-amber-600",
      bg: "bg-amber-50 dark:bg-amber-900/20",
    },
    {
      title: "Overdue",
      value: analytics.overdueTasks,
      icon: AlertCircle,
      description: "Past due date",
      color: analytics.overdueTasks > 0 ? "text-red-600" : "text-slate-500",
      bg: analytics.overdueTasks > 0 ? "bg-red-50 dark:bg-red-900/20" : "bg-slate-50 dark:bg-slate-900/20",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.bg}`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
