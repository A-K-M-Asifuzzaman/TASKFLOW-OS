"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function useProjects(workspaceId: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: async () => {
      const res = await fetch(`/api/projects?workspaceId=${workspaceId}`);
      if (!res.ok) throw new Error("Failed to fetch projects");
      const { data } = await res.json();
      return data;
    },
    enabled: !!workspaceId,
  });

  return { projects: data ?? [], isLoading, error };
}

export function useProject(projectId: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => {
      const res = await fetch(`/api/projects/${projectId}`);
      if (!res.ok) throw new Error("Failed to fetch project");
      const { data } = await res.json();
      return data;
    },
    enabled: !!projectId,
  });

  return { project: data, isLoading, error };
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Record<string, unknown>) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Failed to create project");
      }
      return (await res.json()).data;
    },
    onSuccess: (_, vars: any) => {
      queryClient.invalidateQueries({ queryKey: ["projects", vars.workspaceId] });
    },
  });
}
