import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, format, isPast, isToday, isTomorrow } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "No date";
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  return format(d, "MMM d, yyyy");
}

export function formatRelativeTime(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function isOverdue(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  return isPast(new Date(date)) && !isToday(new Date(date));
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function bytesToSize(bytes: number): string {
  const sizes = ["B", "KB", "MB", "GB"];
  if (bytes === 0) return "0 B";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

export const PRIORITY_CONFIG = {
  LOW: { label: "Low", color: "text-slate-500", bg: "bg-slate-100 dark:bg-slate-800" },
  MEDIUM: { label: "Medium", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
  HIGH: { label: "High", color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20" },
  URGENT: { label: "Urgent", color: "text-red-600", bg: "bg-red-50 dark:bg-red-900/20" },
} as const;

export const STATUS_CONFIG = {
  TODO: { label: "To Do", color: "text-slate-600", bg: "bg-slate-100 dark:bg-slate-800" },
  IN_PROGRESS: { label: "In Progress", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  IN_REVIEW: { label: "In Review", color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20" },
  DONE: { label: "Done", color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
} as const;

export const PROJECT_STATUS_CONFIG = {
  ACTIVE: { label: "Active", color: "text-green-600", bg: "bg-green-50 dark:bg-green-900/20" },
  COMPLETED: { label: "Completed", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/20" },
  ARCHIVED: { label: "Archived", color: "text-slate-500", bg: "bg-slate-100 dark:bg-slate-800" },
  ON_HOLD: { label: "On Hold", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" },
} as const;
