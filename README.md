# TaskFlow OS — Full-Stack Project Management SaaS

> A production-ready, full-stack project management workspace built as a portfolio project.
> Inspired by the UX of Notion + Trello, built with the engineering standards of a real SaaS product.

![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![NextAuth.js](https://img.shields.io/badge/NextAuth.js-000000?style=flat&logo=auth0&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat&logo=vercel&logoColor=white)

---

## Live Demo

| URL | Credentials |
|-----|-------------|
| `https://your-app.vercel.app` | `demo@taskflow.io` / `password123` |

---

## Features

### Core
- **Workspace system** — Create multiple workspaces, invite members with role-based access (Owner · Admin · Member · Viewer)
- **Project management** — Create color-coded projects with status tracking (Active · Completed · On Hold · Archived)
- **Kanban boards** — Drag-and-drop task cards across To Do · In Progress · In Review · Done columns
- **Task management** — Rich task details: title, description, priority, due date, assignee, labels, subtasks, file attachments
- **Comments & activity** — Per-task comment threads with full activity log
- **Notifications** — Real-time notification feed for task assignments and comments

### Auth & Security
- **Google OAuth** via NextAuth.js (one-click sign-in)
- **Email + password** with bcrypt hashing
- **JWT sessions** for stateless authentication
- **RBAC guards** enforced on every API route and service function
- Auto-creates a personal workspace on first sign-up

### Dashboard & Analytics
- Completion rate, task counts, overdue tracking
- Weekly activity chart (created vs. completed tasks)
- Per-project progress bars
- Recent activity feed

### UX
- Dark / light mode with system preference detection
- Loading skeletons on every route (instant perceived navigation)
- Optimistic UI updates on task drag-and-drop and creates
- Fully responsive layout

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 14 App Router | Server Components, streaming, file-based routing |
| Language | TypeScript (strict) | End-to-end type safety |
| Styling | Tailwind CSS + ShadCN UI | Utility-first + accessible component primitives |
| ORM | Prisma v5 | Type-safe DB client, migrations, schema-first |
| Database | PostgreSQL (Neon) | Serverless Postgres, free tier, scales to production |
| Auth | NextAuth.js v4 | Google OAuth + credentials, PrismaAdapter, JWT |
| Data Fetching | TanStack Query v5 | Client-side caching, optimistic updates, mutations |
| Drag & Drop | @dnd-kit | Accessible, performant drag-and-drop |
| Charts | Recharts | Composable chart library for React |
| Validation | Zod + React Hook Form | Schema validation, type inference, form state |
| Deployment | Vercel + Neon | Both free tier, zero-config deployment |

---

## Architecture

```
app/
├── (auth)/                    # Login & register (auth-gated layout)
├── (dashboard)/
│   └── workspace/[workspaceId]/
│       ├── layout.tsx         # Sidebar + membership check
│       ├── page.tsx           # Dashboard with analytics
│       ├── projects/          # Project grid + kanban board
│       ├── my-tasks/          # Tasks assigned to current user
│       ├── analytics/         # Full analytics page
│       ├── members/           # Workspace member management
│       ├── notifications/     # Notification center
│       └── settings/          # Workspace settings
├── api/                       # API routes (thin, delegate to services)
│   ├── auth/                  # NextAuth.js + register
│   ├── tasks/                 # CRUD + reorder + comments
│   ├── projects/              # CRUD
│   ├── workspaces/            # CRUD + member management
│   └── notifications/         # CRUD + mark-read
├── onboarding/                # New user workspace creation
└── page.tsx                   # Landing page / redirect logic

services/                      # All database logic lives here
├── task.service.ts
├── project.service.ts
├── workspace.service.ts
├── activity.service.ts
├── notification.service.ts
└── analytics.service.ts

components/
├── kanban/                    # KanbanBoard, KanbanColumn, TaskCard, CreateTaskDialog
├── tasks/                     # TaskDetailModal, MyTasksView
├── dashboard/                 # StatsCards, ActivityChart, ProjectProgress
├── layout/                    # Sidebar, Header
├── landing/                   # LandingPage
└── ui/                        # ShadCN components
```

**Key patterns:**
- **Service layer** — API routes never touch Prisma directly; all DB logic is in typed service functions
- **Server + Client Components** — Pages server-render data; interactive UI uses `"use client"` components
- **Loading skeletons** — Every route segment has a `loading.tsx` for instant skeleton feedback
- **Zod preprocessing** — Date inputs from `<input type="date">` are coerced to ISO strings before validation

---

## Local Development

### Prerequisites
- Node.js 18+
- npm or pnpm

### 1. Clone and install

```bash
git clone https://github.com/yourusername/taskflow-os.git
cd taskflow-os
npm install
```

### 2. Configure environment

Copy the example env file:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Neon PostgreSQL (pooler URL for app, direct URL for migrations)
DATABASE_URL="postgresql://neondb_owner:<pw>@ep-xxx-pooler.neon.tech/neondb?sslmode=require&channel_binding=require"
DIRECT_URL="postgresql://neondb_owner:<pw>@ep-xxx.neon.tech/neondb?sslmode=require"

NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="any-random-secret-at-least-32-characters-long"

# Optional — Google OAuth (leave blank to use email/password only)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Optional — Cloudinary for file uploads (leave blank to disable)
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""
```

### 3. Set up database

```bash
npx prisma db push       # Creates SQLite DB + applies schema
npx prisma db seed       # Seeds demo user + sample data
```

### 4. Start dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo credentials:** `demo@taskflow.io` / `password123`

---

## Deployment (100% Free)

### Services used
| Service | Free Tier | What it does |
|---------|-----------|--------------|
| **Vercel** | Unlimited hobby projects | Hosts the Next.js app |
| **Neon** | 0.5 GB storage, 190 hrs compute/month | Serverless PostgreSQL |
| **Google Cloud** | Free OAuth quota | Google sign-in |
| **Cloudinary** | 25 GB storage, 25 GB bandwidth/month | File uploads (optional) |

---

### Step 1 — Set up Neon (PostgreSQL)

1. Go to [neon.tech](https://neon.tech) → **Sign Up** (free, no credit card)
2. Click **New Project** → name it `taskflow-os` → **Create Project**
3. On the dashboard, click **Connection Details**
4. Select **Connection string** → copy the URL (looks like `postgresql://user:password@ep-xxx.neon.tech/neondb?sslmode=require`)
5. Keep this tab open — you'll need it in Step 3

---

### Step 2 — Set up Google OAuth (optional but recommended)

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Navigate to **APIs & Services → Credentials**
4. Click **+ Create Credentials → OAuth 2.0 Client ID**
5. Application type: **Web application**
6. Add Authorized redirect URI:
   ```
   https://your-app-name.vercel.app/api/auth/callback/google
   ```
   (Use your actual Vercel URL — you get this after Step 3)
7. Copy the **Client ID** and **Client Secret**

> **Tip:** You can add `http://localhost:3000/api/auth/callback/google` for local testing too.

---

### Step 3 — Deploy to Vercel

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/taskflow-os.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **Sign in with GitHub**

3. Click **Add New → Project** → import your `taskflow-os` repository

4. Vercel auto-detects Next.js. Before clicking Deploy, click **Environment Variables** and add:

   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | Neon **pooler** URL (ends with `-pooler.neon.tech/...`) |
   | `DIRECT_URL` | Neon **direct** URL (without `-pooler` in hostname) |
   | `NEXTAUTH_URL` | `https://your-app-name.vercel.app` |
   | `NEXTAUTH_SECRET` | Any 32+ character random string (generate: `openssl rand -base64 32`) |
   | `GOOGLE_CLIENT_ID` | From Step 2 (or leave blank) |
   | `GOOGLE_CLIENT_SECRET` | From Step 2 (or leave blank) |
   | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | From Cloudinary (or leave blank) |
   | `CLOUDINARY_CLOUD_NAME` | From Cloudinary (or leave blank) |
   | `CLOUDINARY_API_KEY` | From Cloudinary (or leave blank) |
   | `CLOUDINARY_API_SECRET` | From Cloudinary (or leave blank) |

5. Click **Deploy** → wait ~2 minutes

---

### Step 4 — Run database migrations on Neon

After your first deploy, you need to push the Prisma schema to Neon.

**Option A — Run locally against Neon:**
```bash
# In your local terminal, temporarily set DATABASE_URL to Neon
DATABASE_URL="your-neon-connection-string" npx prisma db push
DATABASE_URL="your-neon-connection-string" npx prisma db seed
```

**Option B — Vercel CLI:**
```bash
npm i -g vercel
vercel env pull .env.production.local
npx prisma db push
npx prisma db seed
```

---

### Step 5 — Update Google OAuth redirect URI

1. Go back to Google Cloud Console → **Credentials → your OAuth client**
2. Add the redirect URI you now have:
   ```
   https://your-actual-app-name.vercel.app/api/auth/callback/google
   ```
3. Save — Google OAuth is live

---

### Step 6 — Verify deployment

1. Visit `https://your-app.vercel.app`
2. You should see the TaskFlow OS landing page
3. Sign in with `demo@taskflow.io` / `password123` (from seed data)
4. Try creating a project → creating a task → dragging it across columns

---

### Optional — Cloudinary (file uploads)

1. Go to [cloudinary.com](https://cloudinary.com) → **Sign Up** (free)
2. Dashboard → **Product Environment Settings** → copy:
   - Cloud Name
   - API Key
   - API Secret
3. Add these to your Vercel environment variables (see table in Step 3)
4. Redeploy

---

### Updating after changes

Vercel auto-deploys when you push to `main`:
```bash
git add .
git commit -m "feat: your change"
git push
```

If you change the Prisma schema, run the migration against Neon:
```bash
DATABASE_URL="your-neon-url" npx prisma db push
```

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string (Neon) or `file:./dev.db` for local |
| `NEXTAUTH_URL` | ✅ | Full URL of your app (e.g. `https://taskflow.vercel.app`) |
| `NEXTAUTH_SECRET` | ✅ | Random 32+ char secret for JWT signing |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google OAuth button |
| `GOOGLE_CLIENT_SECRET` | Optional | Enables Google OAuth button |
| `CLOUDINARY_CLOUD_NAME` | Optional | Enables file attachment uploads |
| `CLOUDINARY_API_KEY` | Optional | Enables file attachment uploads |
| `CLOUDINARY_API_SECRET` | Optional | Enables file attachment uploads |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Optional | Client-side Cloudinary config |

---

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| `GET/POST` | `/api/workspaces` | List workspaces / Create workspace |
| `GET/PATCH/DELETE` | `/api/workspaces/[id]` | Get / Update / Delete workspace |
| `GET/POST/DELETE` | `/api/workspaces/[id]/members` | List / Invite / Remove members |
| `GET/POST` | `/api/projects` | List projects / Create project |
| `GET/PATCH/DELETE` | `/api/projects/[id]` | Get / Update / Delete project |
| `GET/POST` | `/api/tasks` | List tasks / Create task |
| `GET/PATCH/DELETE` | `/api/tasks/[id]` | Get / Update / Delete task |
| `POST` | `/api/tasks/reorder` | Bulk reorder tasks (drag-and-drop) |
| `GET/POST` | `/api/tasks/[id]/comments` | List / Add comments |
| `GET/PATCH/DELETE` | `/api/notifications` | List / Mark read / Delete notifications |
| `GET` | `/api/analytics` | Workspace analytics data |
| `GET` | `/api/activity` | Workspace activity feed |
| `POST` | `/api/auth/register` | Email/password registration |

---

## Database Schema

14 models: `User`, `Account`, `Session`, `VerificationToken`, `Workspace`, `WorkspaceMember`, `Project`, `Task`, `TaskComment`, `TaskActivity`, `Notification`, `Attachment`, `Label`, `TaskLabel`

```
User ──< WorkspaceMember >── Workspace
                                │
                          ──< Project
                                │
                          ──< Task ──< TaskComment
                                │ ──< TaskActivity
                                │ ──< Attachment
                                └──< TaskLabel >── Label
```

---

## Scripts

```bash
npm run dev          # Start dev server (http://localhost:3000)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript check
npx prisma studio    # Visual DB browser
npx prisma db push   # Sync schema to DB
npx prisma db seed   # Seed demo data
```

---

## License

MIT — free to use, fork, and adapt for your own portfolio or projects.

---

*Built by [Your Name] · [LinkedIn](https://linkedin.com) · [GitHub](https://github.com)*
