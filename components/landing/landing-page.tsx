"use client";

import Link from "next/link";
import {
  LayoutDashboard, Kanban, Users, BarChart3, Bell, ShieldCheck,
  ArrowRight, Github, CheckCircle2, Zap, Globe, Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: Kanban,
    title: "Kanban Boards",
    description: "Drag-and-drop task management across To Do, In Progress, In Review, and Done columns with real-time updates.",
    color: "text-indigo-500",
    bg: "bg-indigo-50 dark:bg-indigo-950/50",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Invite teammates, assign tasks, leave comments, and track activity across every project in your workspace.",
    color: "text-violet-500",
    bg: "bg-violet-50 dark:bg-violet-950/50",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Visualize team productivity with completion rates, weekly activity charts, and per-project progress tracking.",
    color: "text-blue-500",
    bg: "bg-blue-50 dark:bg-blue-950/50",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Get notified when tasks are assigned to you or when teammates comment on your work. Never miss an update.",
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-950/50",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description: "Fine-grained permissions with Owner, Admin, Member, and Viewer roles to keep your workspace secure.",
    color: "text-green-500",
    bg: "bg-green-50 dark:bg-green-950/50",
  },
  {
    icon: Zap,
    title: "Multi-Workspace",
    description: "Create and switch between multiple workspaces. Personal projects and team work — all in one place.",
    color: "text-orange-500",
    bg: "bg-orange-50 dark:bg-orange-950/50",
  },
];

const TECH_STACK = [
  { name: "Next.js 14", color: "bg-black text-white dark:bg-white dark:text-black" },
  { name: "TypeScript", color: "bg-blue-600 text-white" },
  { name: "Tailwind CSS", color: "bg-cyan-500 text-white" },
  { name: "Prisma ORM", color: "bg-slate-700 text-white" },
  { name: "NextAuth.js", color: "bg-gray-800 text-white" },
  { name: "TanStack Query", color: "bg-red-500 text-white" },
  { name: "ShadCN UI", color: "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" },
  { name: "PostgreSQL", color: "bg-blue-800 text-white" },
  { name: "Zod", color: "bg-indigo-600 text-white" },
  { name: "dnd-kit", color: "bg-purple-600 text-white" },
  { name: "Recharts", color: "bg-green-600 text-white" },
  { name: "Vercel", color: "bg-black text-white dark:bg-white dark:text-black" },
];

const HIGHLIGHTS = [
  "Full-stack production-ready architecture",
  "Google OAuth + email/password authentication",
  "Real-time drag-and-drop Kanban boards",
  "Activity logging & notification system",
  "Dark mode with system preference detection",
  "Deployable on Vercel + Neon in under 10 minutes",
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* ─── Navbar ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              T
            </div>
            <span className="text-lg font-bold">TaskFlow OS</span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#stack" className="hover:text-foreground transition-colors">Tech Stack</a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-background to-violet-50 dark:from-indigo-950/30 dark:via-background dark:to-violet-950/20" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />
        </div>

        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-4 py-1.5 text-sm text-muted-foreground mb-8 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            Full-Stack Portfolio Project · Next.js 14 App Router
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
            The All-in-One
            <span className="block bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
              Project Management OS
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-lg md:text-xl text-muted-foreground leading-relaxed mb-10">
            Manage projects, track tasks with Kanban boards, collaborate with teammates, and
            visualize progress — all in one production-ready workspace built for modern teams.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
            <Link href="/register">
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 h-12 px-8 text-base">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base gap-2">
                <LayoutDashboard className="h-4 w-4" />
                Try Demo
              </Button>
            </Link>
          </div>

          {/* Demo credentials hint */}
          <div className="inline-flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Demo: <code className="font-mono font-medium text-foreground">demo@taskflow.io</code>
            <span>/</span>
            <code className="font-mono font-medium text-foreground">password123</code>
          </div>

          {/* Highlights */}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {HIGHLIGHTS.map((item) => (
              <div key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── App Preview ────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="relative rounded-2xl border bg-card shadow-2xl overflow-hidden">
          {/* Fake browser chrome */}
          <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
            <div className="flex gap-1.5">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-amber-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
            </div>
            <div className="flex-1 mx-4 rounded-md bg-background/60 px-3 py-1 text-xs text-muted-foreground font-mono">
              taskflow-os.vercel.app/workspace/...
            </div>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </div>
          {/* App mockup */}
          <div className="flex h-[420px] overflow-hidden">
            {/* Sidebar */}
            <div className="w-56 border-r bg-card flex flex-col p-3 shrink-0">
              <div className="flex items-center gap-2 px-2 py-2 mb-4">
                <div className="h-6 w-6 rounded bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">A</div>
                <span className="text-sm font-semibold truncate">Acme Workspace</span>
              </div>
              {[
                { icon: LayoutDashboard, label: "Dashboard", active: false },
                { icon: Kanban, label: "Projects", active: true },
                { icon: CheckCircle2, label: "My Tasks", active: false },
                { icon: BarChart3, label: "Analytics", active: false },
                { icon: Users, label: "Members", active: false },
              ].map(({ icon: Icon, label, active }) => (
                <div
                  key={label}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium mb-0.5 ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-muted-foreground hover:bg-accent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {label}
                </div>
              ))}
            </div>
            {/* Main content */}
            <div className="flex-1 overflow-hidden p-5 bg-muted/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Kanban Board</h3>
                <div className="flex gap-2">
                  <div className="h-7 w-24 rounded-md bg-muted animate-pulse" />
                  <div className="h-7 w-28 rounded-md bg-indigo-600/20 border border-indigo-600/30" />
                </div>
              </div>
              <div className="flex gap-3 h-[320px]">
                {["To Do", "In Progress", "In Review", "Done"].map((col, ci) => (
                  <div key={col} className="flex flex-col w-48 shrink-0 rounded-xl bg-muted/60 p-2">
                    <div className="flex items-center gap-1.5 px-1 py-1 mb-2">
                      <div className={`h-1.5 w-1.5 rounded-full ${["bg-slate-400","bg-blue-500","bg-purple-500","bg-green-500"][ci]}`} />
                      <span className="text-[10px] font-semibold">{col}</span>
                    </div>
                    <div className="space-y-2">
                      {Array.from({ length: [3,2,1,2][ci] }).map((_, i) => (
                        <div key={i} className="rounded-lg border bg-card p-2.5 shadow-sm">
                          <div className={`h-2 rounded mb-1.5 ${["w-full","w-3/4","w-5/6","w-4/5"][i % 4]} bg-muted`} />
                          <div className="h-1.5 w-1/2 rounded bg-muted/60 mb-2" />
                          <div className="flex items-center justify-between">
                            <div className={`h-4 w-12 rounded-full text-[8px] flex items-center justify-center ${["bg-amber-100 text-amber-700","bg-red-100 text-red-700","bg-slate-100 text-slate-600"][i % 3]}`}>
                              {["Medium","High","Low"][i % 3]}
                            </div>
                            <div className="h-4 w-4 rounded-full bg-indigo-200" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Features ───────────────────────────────────────────────────── */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-14">
          <Badge variant="outline" className="mb-4 border-indigo-200 text-indigo-600 dark:border-indigo-800 dark:text-indigo-400">
            Features
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to ship</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            A complete project management system built with the tools and patterns used in
            real production applications.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
              >
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${feature.bg}`}>
                  <Icon className={`h-5 w-5 ${feature.color}`} />
                </div>
                <h3 className="font-semibold text-base mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Tech Stack ─────────────────────────────────────────────────── */}
      <section id="stack" className="py-20 border-y bg-muted/30">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-4 border-violet-200 text-violet-600 dark:border-violet-800 dark:text-violet-400">
              Tech Stack
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Built with modern tools</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Every technology choice was deliberate — industry-standard libraries used at
              scale in production.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {TECH_STACK.map((tech) => (
              <span
                key={tech.name}
                className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium ${tech.color}`}
              >
                {tech.name}
              </span>
            ))}
          </div>

          {/* Architecture highlights */}
          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {[
              {
                title: "Service Layer Pattern",
                desc: "All database logic lives in typed service functions. API routes stay thin and focused on HTTP concerns only.",
              },
              {
                title: "Server + Client Components",
                desc: "Pages server-render data-fetched content. Interactive UI is client components. Loading skeletons on every route.",
              },
              {
                title: "Type-Safe End-to-End",
                desc: "Prisma generates DB types. Zod validates API inputs. TypeScript enforces consistency from schema to UI.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border bg-card p-5">
                <h4 className="font-semibold text-sm mb-2">{item.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <div className="relative rounded-3xl overflow-hidden border bg-gradient-to-br from-indigo-600 to-violet-600 p-12 text-white shadow-2xl">
          <div className="absolute inset-0 bg-grid-white/[0.05]" />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to get organized?</h2>
            <p className="text-indigo-100 mb-8 max-w-md mx-auto">
              Create your free account and have a workspace running in under 60 seconds.
              No credit card required.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50 gap-2 h-12 px-8 font-semibold">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 h-12 px-8 gap-2">
                  <Lock className="h-4 w-4" />
                  Try Demo Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────────────────── */}
      <footer className="border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600 text-[10px] font-bold text-white">
              T
            </div>
            <span className="text-sm font-semibold">TaskFlow OS</span>
            <span className="text-xs text-muted-foreground">· Portfolio Project</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Built with Next.js 14 · TypeScript · Tailwind CSS · Prisma · NextAuth.js
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-foreground transition-colors">Register</Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              Source
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
