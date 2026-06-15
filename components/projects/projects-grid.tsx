"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, MoreHorizontal, FolderKanban, Trash2, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateProjectDialog } from "./create-project-dialog";
import { cn, PROJECT_STATUS_CONFIG } from "@/lib/utils";

interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string;
  status: string;
  tasks: { id: string; status: string }[];
  createdBy: { id: string; name: string | null; image: string | null };
}

interface ProjectsGridProps {
  projects: Project[];
  workspaceId: string;
}

export function ProjectsGrid({ projects, workspaceId }: ProjectsGridProps) {
  const [localProjects, setLocalProjects] = useState(projects);
  const [createOpen, setCreateOpen] = useState(false);

  const getProgress = (tasks?: { status: string }[]) => {
    if (!tasks?.length) return 0;
    const done = tasks.filter((t) => t.status === "DONE").length;
    return Math.round((done / tasks.length) * 100);
  };

  const handleDelete = async (projectId: string) => {
    const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (res.ok) setLocalProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Projects</h2>
          <p className="text-sm text-muted-foreground">{localProjects.length} project{localProjects.length !== 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {localProjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed py-16 text-center">
          <FolderKanban className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="font-semibold text-lg mb-1">No projects yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Create your first project to start managing tasks</p>
          <Button onClick={() => setCreateOpen(true)} variant="outline" className="gap-2">
            <Plus className="h-4 w-4" />
            Create Project
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {localProjects.map((project) => {
            const tasks = project.tasks ?? [];
            const progress = getProgress(tasks);
            const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG];
            const completedCount = tasks.filter((t) => t.status === "DONE").length;

            return (
              <Card
                key={project.id}
                className="group relative hover:shadow-md transition-shadow border-0 shadow-sm overflow-hidden"
              >
                {/* Color accent bar */}
                <div className="h-1 w-full" style={{ backgroundColor: project.color }} />

                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/workspace/${workspaceId}/projects/${project.id}`}
                        className="hover:underline"
                      >
                        <CardTitle className="text-base truncate">{project.name}</CardTitle>
                      </Link>
                      {project.description && (
                        <CardDescription className="mt-1 text-xs line-clamp-2">
                          {project.description}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 shrink-0 ml-2"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/workspace/${workspaceId}/projects/${project.id}`}>
                            Open board
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => handleDelete(project.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete project
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{completedCount}/{tasks.length} tasks</span>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] px-1.5 border-0", statusConfig?.color, statusConfig?.bg)}
                    >
                      {statusConfig?.label ?? project.status}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <Progress value={progress} className="h-1.5" />
                    <p className="text-xs text-right text-muted-foreground">{progress}% complete</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        workspaceId={workspaceId}
        onProjectCreated={(project) => setLocalProjects((prev) => [project as any, ...prev])}
      />
    </div>
  );
}
