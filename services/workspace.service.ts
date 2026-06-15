import { db } from "@/lib/db";
import { generateSlug } from "@/lib/utils";
import type { CreateWorkspaceInput, UpdateWorkspaceInput } from "@/lib/validations/workspace";
import { createNotification } from "@/services/notification.service";

export async function getUserWorkspaces(userId: string) {
  return db.workspace.findMany({
    where: {
      members: { some: { userId } },
    },
    include: {
      owner: { select: { id: true, name: true, email: true, image: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
        orderBy: { joinedAt: "asc" },
      },
      _count: { select: { projects: true, members: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getWorkspaceById(workspaceId: string, userId: string) {
  const workspace = await db.workspace.findFirst({
    where: {
      id: workspaceId,
      members: { some: { userId } },
    },
    include: {
      owner: { select: { id: true, name: true, email: true, image: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
        orderBy: { joinedAt: "asc" },
      },
      _count: { select: { projects: true, members: true } },
    },
  });
  return workspace;
}

export async function createWorkspace(userId: string, data: CreateWorkspaceInput) {
  const slug = `${generateSlug(data.name)}-${Math.random().toString(36).slice(2, 6)}`;

  const workspace = await db.workspace.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      ownerId: userId,
      members: {
        create: { userId, role: "OWNER" },
      },
    },
    include: {
      owner: { select: { id: true, name: true, email: true, image: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
      },
    },
  });

  return workspace;
}

export async function updateWorkspace(
  workspaceId: string,
  userId: string,
  data: UpdateWorkspaceInput
) {
  await assertWorkspaceAdmin(workspaceId, userId);
  return db.workspace.update({
    where: { id: workspaceId },
    data,
  });
}

export async function deleteWorkspace(workspaceId: string, userId: string) {
  const workspace = await db.workspace.findFirst({
    where: { id: workspaceId, ownerId: userId },
  });
  if (!workspace) throw new Error("Unauthorized");
  return db.workspace.delete({ where: { id: workspaceId } });
}

export async function inviteMember(
  workspaceId: string,
  inviterId: string,
  email: string,
  role: "ADMIN" | "MEMBER" | "VIEWER"
) {
  await assertWorkspaceAdmin(workspaceId, inviterId);

  const invitee = await db.user.findUnique({ where: { email } });
  if (!invitee) throw new Error("User not found. They must register first.");

  const existing = await db.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId: invitee.id } },
  });
  if (existing) throw new Error("User is already a member of this workspace.");

  const [member, workspace, inviter] = await Promise.all([
    db.workspaceMember.create({
      data: { workspaceId, userId: invitee.id, role, invitedBy: inviterId },
      include: { user: { select: { id: true, name: true, email: true, image: true } } },
    }),
    db.workspace.findUnique({ where: { id: workspaceId }, select: { name: true } }),
    db.user.findUnique({ where: { id: inviterId }, select: { name: true } }),
  ]);

  await createNotification({
    type: "WORKSPACE_INVITE",
    title: "You've been added to a workspace",
    message: `${inviter?.name ?? "Someone"} added you to "${workspace?.name ?? "a workspace"}" as ${role.charAt(0) + role.slice(1).toLowerCase()}.`,
    userId: invitee.id,
    actorId: inviterId,
  });

  return member;
}

export async function removeMember(workspaceId: string, actorId: string, targetUserId: string) {
  const workspace = await db.workspace.findFirst({ where: { id: workspaceId } });
  if (!workspace) throw new Error("Workspace not found");

  if (workspace.ownerId === targetUserId) throw new Error("Cannot remove the workspace owner");

  await assertWorkspaceAdmin(workspaceId, actorId);

  return db.workspaceMember.delete({
    where: { workspaceId_userId: { workspaceId, userId: targetUserId } },
  });
}

// ─── Guards ───────────────────────────────────────────────────────────────────

export async function assertWorkspaceMember(workspaceId: string, userId: string) {
  const member = await db.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
  });
  if (!member) throw new Error("You are not a member of this workspace");
  return member;
}

export async function assertWorkspaceAdmin(workspaceId: string, userId: string) {
  const member = await db.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
  });
  if (!member || !["OWNER", "ADMIN"].includes(member.role)) {
    throw new Error("You do not have permission to perform this action");
  }
  return member;
}
