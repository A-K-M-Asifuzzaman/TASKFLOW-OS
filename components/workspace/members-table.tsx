"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus, Trash2, Crown, Shield, User } from "lucide-react";
import { inviteMemberSchema, type InviteMemberInput } from "@/lib/validations/workspace";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { getInitials } from "@/lib/utils";

interface Member {
  id: string;
  role: string;
  user: { id: string; name: string | null; email: string; image: string | null };
}

interface MembersTableProps {
  workspace: {
    id: string;
    name: string;
    ownerId: string;
    members: Member[];
  };
  currentUserId: string;
}

const ROLE_ICONS = {
  OWNER: Crown,
  ADMIN: Shield,
  MEMBER: User,
  VIEWER: User,
};

const ROLE_COLORS = {
  OWNER: "text-amber-600 bg-amber-50 dark:bg-amber-900/20",
  ADMIN: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
  MEMBER: "text-slate-600 bg-slate-100 dark:bg-slate-800",
  VIEWER: "text-slate-500 bg-slate-50 dark:bg-slate-900",
};

export function MembersTable({ workspace, currentUserId }: MembersTableProps) {
  const [members, setMembers] = useState<Member[]>(workspace.members);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const isOwnerOrAdmin = members.find(
    (m) => m.user.id === currentUserId && ["OWNER", "ADMIN"].includes(m.role)
  );

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { role: "MEMBER" },
  });

  const onInvite = async (data: InviteMemberInput) => {
    setApiError(null);
    const res = await fetch(`/api/workspaces/${workspace.id}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const body = await res.json();
      setApiError(body.error ?? "Failed to invite member");
      return;
    }

    const { data: member } = await res.json();
    setMembers((prev) => [...prev, member]);
    reset();
    setInviteOpen(false);
  };

  const handleRemove = async (userId: string) => {
    const res = await fetch(`/api/workspaces/${workspace.id}/members`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (res.ok) setMembers((prev) => prev.filter((m) => m.user.id !== userId));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">Team Members</h2>
          <p className="text-sm text-muted-foreground truncate">{members.length} member{members.length !== 1 ? "s" : ""} in {workspace.name}</p>
        </div>
        {isOwnerOrAdmin && (
          <Button onClick={() => setInviteOpen(true)} className="shrink-0 gap-2">
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">Invite Member</span>
            <span className="sm:hidden">Invite</span>
          </Button>
        )}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="divide-y">
            {members.map((member) => {
              const RoleIcon = ROLE_ICONS[member.role as keyof typeof ROLE_ICONS] ?? User;
              return (
                <div key={member.id} className="flex items-center gap-3 px-4 py-3 md:gap-4 md:px-6 md:py-4">
                  <Avatar className="h-9 w-9 shrink-0 md:h-10 md:w-10">
                    <AvatarImage src={member.user.image ?? ""} />
                    <AvatarFallback>{getInitials(member.user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate text-sm md:text-base">{member.user.name ?? "Unknown"}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.user.email}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`hidden sm:flex border-0 gap-1 ${ROLE_COLORS[member.role as keyof typeof ROLE_COLORS]}`}
                  >
                    <RoleIcon className="h-3 w-3" />
                    {member.role.charAt(0) + member.role.slice(1).toLowerCase()}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`sm:hidden border-0 ${ROLE_COLORS[member.role as keyof typeof ROLE_COLORS]}`}
                  >
                    <RoleIcon className="h-3 w-3" />
                  </Badge>
                  {isOwnerOrAdmin &&
                    member.user.id !== currentUserId &&
                    member.role !== "OWNER" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => handleRemove(member.user.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-sm" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Invite Member</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onInvite)} className="space-y-4">
            {apiError && (
              <div className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {apiError}
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" placeholder="colleague@company.com" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select defaultValue="MEMBER" onValueChange={(v) => setValue("role", v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin — Can manage projects & members</SelectItem>
                  <SelectItem value="MEMBER">Member — Can create & edit tasks</SelectItem>
                  <SelectItem value="VIEWER">Viewer — Read-only access</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
