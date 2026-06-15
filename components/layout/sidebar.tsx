"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Bell,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  BarChart3,
  CheckSquare,
  X,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspaces } from "@/hooks/use-workspace";
import { useSidebar } from "@/components/providers/sidebar-provider";

interface SidebarProps {
  workspaceId: string;
}

export function Sidebar({ workspaceId }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { workspaces } = useWorkspaces();
  const { isOpen, close } = useSidebar();

  const currentWorkspace = (workspaces as any[])?.find((w: any) => w.id === workspaceId);

  const navItems = [
    { label: "Dashboard", href: `/workspace/${workspaceId}`, icon: LayoutDashboard, exact: true },
    { label: "Projects",  href: `/workspace/${workspaceId}/projects`, icon: FolderKanban },
    { label: "My Tasks",  href: `/workspace/${workspaceId}/my-tasks`, icon: CheckSquare },
    { label: "Analytics", href: `/workspace/${workspaceId}/analytics`, icon: BarChart3 },
    { label: "Members",   href: `/workspace/${workspaceId}/members`, icon: Users },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={close}
        />
      )}

      <aside
        className={cn(
          "flex h-screen w-64 shrink-0 flex-col border-r bg-card",
          "fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out",
          "md:static md:z-auto md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Mobile close button */}
        <button
          onClick={close}
          className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:text-foreground md:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Workspace Switcher */}
        <div className="flex h-16 items-center border-b px-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-between px-2 font-semibold hover:bg-accent"
              >
                <div className="flex items-center gap-2 truncate">
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: "#6366f1" }}
                  >
                    {currentWorkspace?.name?.[0]?.toUpperCase() ?? "W"}
                  </div>
                  <span className="truncate text-sm">
                    {currentWorkspace?.name ?? "Workspace"}
                  </span>
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-60" align="start">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Workspaces
              </DropdownMenuLabel>
              {(workspaces as any[])?.map((ws: any) => (
                <DropdownMenuItem key={ws.id} asChild>
                  <Link
                    href={`/workspace/${ws.id}`}
                    className="flex items-center gap-2"
                    onClick={close}
                  >
                    <div
                      className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold text-white"
                      style={{ backgroundColor: "#6366f1" }}
                    >
                      {ws.name[0].toUpperCase()}
                    </div>
                    <span className="truncate">{ws.name}</span>
                    {ws.id === workspaceId && (
                      <span className="ml-auto text-primary">✓</span>
                    )}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  href="/onboarding/workspace"
                  className="flex items-center gap-2 text-primary"
                  onClick={close}
                >
                  <Plus className="h-4 w-4" />
                  Create workspace
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={close}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Separator className="my-4" />

          <div className="space-y-1">
            <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Projects
            </p>
            <p className="px-3 py-2 text-xs text-muted-foreground">
              Open a project to see it here.
            </p>
          </div>
        </ScrollArea>

        {/* Bottom: Notifications + User */}
        <div className="border-t p-3 space-y-1">
          <Link
            href={`/workspace/${workspaceId}/notifications`}
            onClick={close}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              pathname.includes("/notifications")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <Bell className="h-4 w-4" />
            Notifications
          </Link>
          <Link
            href={`/workspace/${workspaceId}/settings`}
            onClick={close}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>

          <Separator className="my-2" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3 px-3">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={session?.user?.image ?? ""} />
                  <AvatarFallback className="text-xs">
                    {getInitials(session?.user?.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start truncate">
                  <span className="truncate text-sm font-medium leading-none">
                    {session?.user?.name ?? "User"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {session?.user?.email}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" side="top">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">{session?.user?.name}</p>
                  <p className="text-xs text-muted-foreground">{session?.user?.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
    </>
  );
}
