import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const hashedPassword = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@taskflow.io" },
    update: {},
    create: {
      name: "Alex Johnson",
      email: "demo@taskflow.io",
      password: hashedPassword,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: "sarah@taskflow.io" },
    update: {},
    create: {
      name: "Sarah Chen",
      email: "sarah@taskflow.io",
      password: hashedPassword,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: "my-startup" },
    update: {},
    create: {
      name: "My Startup",
      slug: "my-startup",
      description: "Main workspace for product development",
      ownerId: user.id,
    },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: user.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: user.id, role: "OWNER" },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: user2.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: user2.id, role: "MEMBER", invitedBy: user.id },
  });

  const project1 = await prisma.project.upsert({
    where: { id: "seed-project-1" },
    update: {},
    create: {
      id: "seed-project-1",
      name: "Product Redesign",
      description: "Full redesign of the core product experience",
      status: "ACTIVE",
      color: "#6366f1",
      workspaceId: workspace.id,
      createdById: user.id,
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  const project2 = await prisma.project.upsert({
    where: { id: "seed-project-2" },
    update: {},
    create: {
      id: "seed-project-2",
      name: "API v2 Migration",
      description: "Migrate backend to new API architecture",
      status: "ACTIVE",
      color: "#f59e0b",
      workspaceId: workspace.id,
      createdById: user.id,
    },
  });

  const taskData = [
    {
      id: "seed-task-1",
      title: "Design new onboarding flow",
      description: "Create wireframes and high-fidelity mockups for the new user onboarding experience.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      projectId: project1.id,
      assigneeId: user.id,
      createdById: user.id,
      order: 1,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      id: "seed-task-2",
      title: "Update component library",
      description: "Audit and update all UI components to match new design system.",
      status: "TODO",
      priority: "MEDIUM",
      projectId: project1.id,
      assigneeId: user2.id,
      createdById: user.id,
      order: 2,
    },
    {
      id: "seed-task-3",
      title: "User research interviews",
      description: "Conduct 10 user interviews to validate redesign assumptions.",
      status: "DONE",
      priority: "HIGH",
      projectId: project1.id,
      assigneeId: user.id,
      createdById: user.id,
      order: 3,
      completedAt: new Date(),
    },
    {
      id: "seed-task-4",
      title: "Set up REST API endpoints",
      description: "Create all new v2 REST endpoints with proper authentication.",
      status: "TODO",
      priority: "URGENT",
      projectId: project2.id,
      assigneeId: user2.id,
      createdById: user.id,
      order: 1,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: "seed-task-5",
      title: "Write API documentation",
      description: "Document all endpoints with OpenAPI spec.",
      status: "TODO",
      priority: "LOW",
      projectId: project2.id,
      assigneeId: user.id,
      createdById: user.id,
      order: 2,
    },
    {
      id: "seed-task-6",
      title: "Database schema migration",
      description: "Write and test migration scripts for v2 schema changes.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      projectId: project2.id,
      assigneeId: user2.id,
      createdById: user.id,
      order: 3,
    },
  ];

  for (const task of taskData) {
    await prisma.task.upsert({ where: { id: task.id }, update: {}, create: task as any });
  }

  const activities = [
    { action: "created task", taskId: "seed-task-1", projectId: project1.id, userId: user.id },
    { action: "changed status to IN_PROGRESS", taskId: "seed-task-1", projectId: project1.id, userId: user.id, metadata: JSON.stringify({ from: "TODO", to: "IN_PROGRESS" }) },
    { action: "completed task", taskId: "seed-task-3", projectId: project1.id, userId: user.id, metadata: JSON.stringify({ status: "DONE" }) },
  ];
  for (const a of activities) {
    await prisma.taskActivity.create({ data: a });
  }

  console.log("✅ Seed complete!");
  console.log("   Login: demo@taskflow.io / password123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
