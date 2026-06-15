import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

interface ProjectProgressProps {
  projects: {
    projectId: string;
    projectName: string;
    color: string;
    total: number;
    completed: number;
    progress: number;
  }[];
  workspaceId: string;
}

export function ProjectProgress({ projects, workspaceId }: ProjectProgressProps) {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">Project Progress</CardTitle>
        <CardDescription>Task completion across all projects</CardDescription>
      </CardHeader>
      <CardContent>
        {projects.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No projects yet</p>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project.projectId} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <Link
                      href={`/workspace/${workspaceId}/projects/${project.projectId}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {project.projectName}
                    </Link>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {project.completed}/{project.total} tasks
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Progress value={project.progress} className="flex-1 h-1.5" />
                  <span className="text-xs font-medium w-8 text-right">{project.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
