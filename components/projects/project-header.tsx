"use client";

import Link from "next/link";
import { ChevronRight, Calendar, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PROJECT_STATUS_CONFIG, formatDate, cn } from "@/lib/utils";

interface ProjectHeaderProps {
  project: {
    id: string;
    name: string;
    description: string | null;
    color: string;
    status: string;
    endDate?: Date | null;
    workspace: {
      members: { userId: string }[];
    };
    tasks: { id: string; status: string }[];
  };
  workspaceId: string;
}

export function ProjectHeader({ project, workspaceId }: ProjectHeaderProps) {
  const completedTasks = project.tasks.filter((t) => t.status === "DONE").length;
  const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG];

  return (
    <div className="border-b bg-card px-6 py-3">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
        <Link href={`/workspace/${workspaceId}/projects`} className="hover:text-foreground">
          Projects
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium">{project.name}</span>
      </nav>

      <div className="flex items-center gap-4">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white text-sm font-bold"
          style={{ backgroundColor: project.color }}
        >
          {project.name[0]?.toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="font-semibold text-lg leading-tight truncate">{project.name}</h1>
          {project.description && (
            <p className="text-xs text-muted-foreground truncate">{project.description}</p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Badge
            variant="outline"
            className={cn("text-xs border-0", statusConfig?.color, statusConfig?.bg)}
          >
            {statusConfig?.label}
          </Badge>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-xs text-muted-foreground">
            {completedTasks}/{project.tasks.length} tasks done
          </span>
          {project.endDate && (
            <>
              <Separator orientation="vertical" className="h-4" />
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                Due {formatDate(project.endDate)}
              </span>
            </>
          )}
          <Separator orientation="vertical" className="h-4" />
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {project.workspace.members.length} members
          </span>
        </div>
      </div>
    </div>
  );
}
