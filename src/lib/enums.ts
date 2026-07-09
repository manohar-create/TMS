// Central definition of enum-like values used across the app.
// Stored as strings in the DB for SQLite/PostgreSQL portability.

export const ROLES = ["SUPER_ADMIN", "MANAGER", "TEAM_LEAD", "EMPLOYEE"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  MANAGER: "Manager",
  TEAM_LEAD: "Team Lead",
  EMPLOYEE: "Employee",
};

export const USER_STATUSES = ["ACTIVE", "INACTIVE", "INVITED"] as const;

export const PROJECT_STATUSES = [
  "PLANNING",
  "ACTIVE",
  "ON_HOLD",
  "DELAYED",
  "COMPLETED",
  "CANCELLED",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_TYPES = [
  "IMPLEMENTATION",
  "SUPPORT",
  "MIGRATION",
  "ROLLOUT",
  "CONSULTING",
] as const;

export const TASK_STATUSES = [
  "NEW",
  "OPEN",
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING",
  "BLOCKED",
  "COMPLETED",
  "CLOSED",
  "REJECTED",
  "CANCELLED",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

// Columns shown on the Kanban board (a curated subset / ordering)
export const KANBAN_COLUMNS: TaskStatus[] = [
  "NEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "WAITING",
  "BLOCKED",
  "COMPLETED",
];

export const DONE_STATUSES: TaskStatus[] = ["COMPLETED", "CLOSED"];

export const PRIORITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const TASK_SOURCES = [
  "MANUAL",
  "PROJECT",
  "EMAIL",
  "TEAMS",
  "EXCEL",
  "API",
  "RECURRING",
] as const;

export const TASK_TYPES = ["TASK", "BUG", "STORY", "EPIC", "MILESTONE"] as const;

export const TASK_VISIBILITY = ["PROJECT", "TEAM", "INDIVIDUAL"] as const;

export const RECURRING_OPTIONS = ["NONE", "DAILY", "WEEKLY", "MONTHLY"] as const;

// Predefined implementation tasks auto-generated when a project is created.
export const IMPLEMENTATION_TEMPLATE: { title: string; offsetDays: number }[] = [
  { title: "Kickoff Meeting", offsetDays: 2 },
  { title: "Requirement Gathering", offsetDays: 10 },
  { title: "Configuration", offsetDays: 25 },
  { title: "Testing", offsetDays: 40 },
  { title: "Training", offsetDays: 50 },
  { title: "Go Live", offsetDays: 60 },
  { title: "Hypercare", offsetDays: 75 },
  { title: "Closure", offsetDays: 85 },
];

export const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  OPEN: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  ASSIGNED: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  IN_PROGRESS: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  WAITING: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  BLOCKED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  COMPLETED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  CLOSED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  REJECTED: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  CANCELLED: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
  // project
  PLANNING: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  ACTIVE: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  ON_HOLD: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  DELAYED: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
};

export const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  HIGH: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  LOW: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export function labelize(value?: string | null): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
