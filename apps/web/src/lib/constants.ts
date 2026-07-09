export const TASK_STATUSES = [
  'NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'BLOCKED',
  'COMPLETED', 'CLOSED', 'REJECTED', 'CANCELLED',
] as const;

export const KANBAN_COLUMNS = [
  { key: 'NEW', label: 'New' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'WAITING', label: 'Waiting' },
  { key: 'BLOCKED', label: 'Blocked' },
  { key: 'COMPLETED', label: 'Completed' },
] as const;

export const STATUS_LABELS: Record<string, string> = {
  NEW: 'New', OPEN: 'Open', ASSIGNED: 'Assigned', IN_PROGRESS: 'In Progress',
  WAITING: 'Waiting', BLOCKED: 'Blocked', COMPLETED: 'Completed', CLOSED: 'Closed',
  REJECTED: 'Rejected', CANCELLED: 'Cancelled',
};

export const STATUS_COLORS: Record<string, string> = {
  NEW: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  OPEN: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  ASSIGNED: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  IN_PROGRESS: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  WAITING: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  BLOCKED: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  COMPLETED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  CLOSED: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
  REJECTED: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
  CANCELLED: 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
};

export const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

export const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
  MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
  LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
};

export const PRIORITY_DOT: Record<string, string> = {
  CRITICAL: 'bg-red-500', HIGH: 'bg-orange-500', MEDIUM: 'bg-yellow-500', LOW: 'bg-slate-400',
};

export const PROJECT_STATUSES = ['PLANNING', 'ACTIVE', 'ON_HOLD', 'DELAYED', 'COMPLETED', 'CANCELLED'] as const;

export const PROJECT_STATUS_COLORS: Record<string, string> = {
  PLANNING: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  ACTIVE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  ON_HOLD: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  DELAYED: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  COMPLETED: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
  CANCELLED: 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin', MANAGER: 'Manager', TEAM_LEAD: 'Team Lead', EMPLOYEE: 'Employee',
};

export const SOURCE_LABELS: Record<string, string> = {
  MANUAL: 'Manual', PROJECT: 'Project', EMAIL: 'Email', TEAMS: 'Microsoft Teams',
  EXCEL_IMPORT: 'Excel Import', API: 'API', RECURRING: 'Recurring', TEMPLATE: 'Template',
};

export const DEFAULT_WIDGETS = {
  totalProjects: true, activeProjects: true, delayedProjects: true, completedProjects: true,
  totalTasks: true, pendingTasks: true, overdueTasks: true, todayTasks: true,
  highPriorityTasks: true, teamPerformance: true, personalPerformance: true,
  charts: true, recentActivities: true, upcomingDeadlines: true, calendar: true,
} as const;

export type WidgetKey = keyof typeof DEFAULT_WIDGETS;

export const WIDGET_LABELS: Record<string, string> = {
  totalProjects: 'Total Projects', activeProjects: 'Active Projects',
  delayedProjects: 'Delayed Projects', completedProjects: 'Completed Projects',
  totalTasks: 'Total Tasks', pendingTasks: 'Pending Tasks', overdueTasks: 'Overdue Tasks',
  todayTasks: "Today's Tasks", highPriorityTasks: 'High Priority Tasks',
  teamPerformance: 'Team Performance', personalPerformance: 'Personal Performance',
  charts: 'Charts', recentActivities: 'Recent Activities',
  upcomingDeadlines: 'Upcoming Deadlines', calendar: 'Calendar',
};
