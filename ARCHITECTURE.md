# TaskFlow OS — Architecture Reference

## Tech Stack

| Layer        | Technology                                     |
|--------------|------------------------------------------------|
| Framework    | Next.js 14 (App Router)                        |
| Language     | TypeScript (strict)                            |
| Styling      | Tailwind CSS + ShadCN UI                       |
| State        | TanStack Query v5                              |
| Database     | PostgreSQL (Neon/Supabase)                     |
| ORM          | Prisma v5                                      |
| Auth         | NextAuth.js v4 (Google OAuth + Credentials)    |
| Drag & Drop  | @dnd-kit/core + @dnd-kit/sortable              |
| Charts       | Recharts                                       |
| Validation   | Zod + React Hook Form                          |
| Storage      | Cloudinary                                     |
| Deployment   | Vercel + Neon                                  |

---

## System Architecture

```
Browser ──► Next.js App Router
              │
              ├── Server Components (data fetching, SEO, auth guards)
              │     └── Services (Prisma queries, business logic)
              │           └── Prisma Client ──► PostgreSQL
              │
              └── Client Components (interactivity, forms, drag-and-drop)
                    └── TanStack Query ──► Next.js API Routes
                                              └── Services ──► Prisma
```

---

## Folder Structure

```
taskflow-os/
├── app/
│   ├── api/                          # REST API routes
│   │   ├── auth/[...nextauth]/       # NextAuth handler
│   │   ├── auth/register/            # POST register
│   │   ├── workspaces/               # CRUD workspaces
│   │   ├── workspaces/[id]/members/  # Invite/remove members
│   │   ├── projects/                 # CRUD projects
│   │   ├── projects/[id]/            # Single project
│   │   ├── tasks/                    # CRUD tasks
│   │   ├── tasks/[id]/               # Single task
│   │   ├── tasks/[id]/comments/      # Task comments
│   │   ├── tasks/reorder/            # Kanban drag-drop
│   │   ├── notifications/            # Read/manage notifications
│   │   ├── analytics/                # Workspace analytics
│   │   └── activity/                 # Activity feed
│   ├── (auth)/                       # Auth pages (redirects logged-in users)
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/                  # Protected pages (redirects unauthenticated)
│   │   ├── workspace/[workspaceId]/  # Per-workspace layout (sidebar)
│   │   │   ├── page.tsx              # Dashboard with analytics
│   │   │   ├── projects/page.tsx     # Projects grid
│   │   │   ├── projects/[id]/page.tsx # Kanban board
│   │   │   ├── my-tasks/page.tsx     # Assigned tasks list
│   │   │   ├── analytics/page.tsx    # Full analytics
│   │   │   └── members/page.tsx      # Team management
│   │   └── notifications/page.tsx    # All notifications
│   ├── layout.tsx                    # Root layout (providers)
│   ├── page.tsx                      # Root redirect
│   └── globals.css                   # Tailwind + CSS variables
├── components/
│   ├── ui/                           # ShadCN base components
│   ├── layout/                       # Sidebar, Header
│   ├── kanban/                       # KanbanBoard, KanbanColumn, TaskCard
│   ├── tasks/                        # TaskDetailModal, MyTasksView
│   ├── projects/                     # ProjectsGrid, CreateProjectDialog
│   ├── dashboard/                    # StatsCards, ActivityChart, ProjectProgress
│   ├── workspace/                    # MembersTable
│   ├── notifications/                # NotificationsPage
│   └── providers/                    # QueryProvider, SessionProvider, ThemeProvider
├── services/                         # Server-side business logic
│   ├── workspace.service.ts
│   ├── project.service.ts
│   ├── task.service.ts
│   ├── activity.service.ts
│   ├── notification.service.ts
│   └── analytics.service.ts
├── hooks/                            # TanStack Query hooks
│   ├── use-workspace.ts
│   ├── use-projects.ts
│   ├── use-tasks.ts
│   └── use-notifications.ts
├── lib/
│   ├── auth.ts                       # NextAuth config
│   ├── db.ts                         # Prisma singleton
│   ├── cloudinary.ts                 # Cloudinary upload helpers
│   ├── utils.ts                      # cn(), formatDate(), constants
│   └── validations/                  # Zod schemas
│       ├── auth.ts
│       ├── workspace.ts
│       ├── project.ts
│       └── task.ts
├── types/
│   └── index.ts                      # Extended Prisma types, API shapes
└── prisma/
    ├── schema.prisma                 # Full DB schema
    └── seed.ts                       # Demo data seeder
```

---

## Data Model (Key Relations)

```
User ──┬──owns──► Workspace ──contains──► Project ──contains──► Task
       │                │                                          │
       │            members                                    ├── comments
       │         (WorkspaceMember)                             ├── attachments
       ├── assigned tasks                                      ├── activities
       ├── created tasks                                       ├── notifications
       └── notifications                                       └── labels (M:M)
```

---

## API Design

| Method | Endpoint                               | Description                    |
|--------|----------------------------------------|--------------------------------|
| POST   | /api/auth/register                     | Register new user              |
| GET    | /api/workspaces                        | List user's workspaces         |
| POST   | /api/workspaces                        | Create workspace               |
| GET    | /api/workspaces/:id                    | Get workspace                  |
| PATCH  | /api/workspaces/:id                    | Update workspace               |
| DELETE | /api/workspaces/:id                    | Delete workspace               |
| POST   | /api/workspaces/:id/members            | Invite member                  |
| DELETE | /api/workspaces/:id/members            | Remove member                  |
| GET    | /api/projects?workspaceId=             | List projects                  |
| POST   | /api/projects                          | Create project                 |
| GET    | /api/projects/:id                      | Get project with tasks         |
| PATCH  | /api/projects/:id                      | Update project                 |
| DELETE | /api/projects/:id                      | Delete project                 |
| GET    | /api/tasks?projectId=                  | List tasks                     |
| POST   | /api/tasks                             | Create task                    |
| GET    | /api/tasks/:id                         | Get task with comments         |
| PATCH  | /api/tasks/:id                         | Update task (inline editing)   |
| DELETE | /api/tasks/:id                         | Delete task                    |
| GET    | /api/tasks/:id/comments                | List comments                  |
| POST   | /api/tasks/:id/comments                | Add comment                    |
| POST   | /api/tasks/reorder                     | Bulk reorder (Kanban drag-end) |
| GET    | /api/notifications                     | List notifications             |
| PATCH  | /api/notifications                     | Mark read                      |
| DELETE | /api/notifications?id=                 | Delete notification            |
| GET    | /api/analytics?workspaceId=            | Workspace analytics            |
| GET    | /api/activity?workspaceId=             | Activity feed                  |

---

## Authentication Flow

1. User visits `/login`
2. Credentials: bcrypt-hashed password in DB → NextAuth Credentials provider
3. Google OAuth: `GoogleProvider` → auto-create user + workspace via `events.createUser`
4. Session stored as JWT, enriched with `user.id`
5. Route guards: server components call `getAuth()`, API routes call `getAuth()`
6. RBAC: workspace member roles (OWNER > ADMIN > MEMBER > VIEWER) enforced in service layer

---

## MVP Build Plan (Phase 1)

1. `npm install` all dependencies
2. `cp .env.example .env.local` and fill values
3. `npx prisma generate && npx prisma migrate dev --name init`
4. `npm run db:seed` (creates demo@taskflow.io / password123 + sample data)
5. `npm run dev` → http://localhost:3000

**Install required ShadCN components:**
```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input label card badge avatar dialog select textarea progress separator scroll-area dropdown-menu tooltip tabs toast
```

---

## Phased Development Plan

### MVP (Current — Phase 1)
- [x] Authentication (email/password + Google)
- [x] Workspace system
- [x] Projects CRUD
- [x] Task management (full CRUD)
- [x] Kanban board (drag & drop)
- [x] Task comments
- [x] Notifications system
- [x] Dashboard analytics
- [x] Team members management
- [x] Dark mode

### V1 (Phase 2 — Polish)
- [ ] Real-time updates (WebSockets / Pusher)
- [ ] File attachments via Cloudinary UI
- [ ] Task labels (color tags)
- [ ] Subtasks expansion in Kanban
- [ ] Email notifications (Resend/Nodemailer)
- [ ] Project timeline (Gantt-lite)
- [ ] Search (full-text across tasks)
- [ ] Keyboard shortcuts

### V2 (Phase 3 — Growth)
- [ ] Workspace billing tiers (Stripe)
- [ ] Project templates
- [ ] Time tracking per task
- [ ] Export to CSV/PDF
- [ ] Public project sharing links
- [ ] Mobile app (React Native / Expo)
- [ ] AI task description generator (Claude API)
- [ ] Advanced analytics (burn-down charts)
