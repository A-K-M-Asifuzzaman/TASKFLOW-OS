"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Header } from "@/components/layout/header";
import { useWorkspace } from "@/hooks/use-workspace";

interface PageProps { params: { workspaceId: string } }

export default function WorkspaceSettingsPage({ params }: PageProps) {
  const { workspaceId } = params;
  const { workspace, isLoading } = useWorkspace(workspaceId);
  const { data: session } = useSession();
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const isOwner = workspace?.ownerId === session?.user?.id;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    const res = await fetch(`/api/workspaces/${workspaceId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name || workspace?.name,
        description: description || workspace?.description,
      }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? "Failed to update workspace");
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure? This will permanently delete the workspace and all its projects and tasks.")) return;
    setDeleting(true);
    const res = await fetch(`/api/workspaces/${workspaceId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
    } else {
      const body = await res.json();
      setError(body.error ?? "Failed to delete workspace");
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title="Settings" />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <Header title="Settings" />
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-2xl space-y-6">
          {/* General settings */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle>General</CardTitle>
              <CardDescription>Update your workspace name and description.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                {error && (
                  <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>
                )}
                {success && (
                  <div className="rounded-md bg-green-50 dark:bg-green-900/20 px-3 py-2 text-sm text-green-600">
                    Workspace updated successfully.
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="name">Workspace Name</Label>
                  <Input
                    id="name"
                    defaultValue={workspace?.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Workspace name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    defaultValue={workspace?.description ?? ""}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What is this workspace for?"
                    rows={3}
                  />
                </div>
                <Button type="submit" disabled={saving} className="gap-2">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Danger zone */}
          {isOwner && (
            <Card className="border-destructive/30 shadow-sm">
              <CardHeader>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions that affect your entire workspace.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Delete this workspace</p>
                    <p className="text-xs text-muted-foreground">
                      Permanently deletes all projects, tasks, and members.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-2"
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    Delete Workspace
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
