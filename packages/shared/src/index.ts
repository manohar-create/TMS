export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  MANAGER = 'MANAGER',
  TEAM_LEAD = 'TEAM_LEAD',
  EMPLOYEE = 'EMPLOYEE',
}

export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  DELAYED = 'DELAYED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ProjectPriority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum EntityStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  COMPLETED = 'COMPLETED',
}

export enum TaskStatus {
  NEW = 'NEW',
  OPEN = 'OPEN',
  ASSIGNED = 'ASSIGNED',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING = 'WAITING',
  BLOCKED = 'BLOCKED',
  COMPLETED = 'COMPLETED',
  CLOSED = 'CLOSED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export enum TaskPriority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum TaskSource {
  MANUAL = 'MANUAL',
  PROJECT = 'PROJECT',
  EMAIL = 'EMAIL',
  MICROSOFT_TEAMS = 'MICROSOFT_TEAMS',
  EXCEL_IMPORT = 'EXCEL_IMPORT',
  API = 'API',
  RECURRING = 'RECURRING',
  TEMPLATE = 'TEMPLATE',
}

export enum TeamStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum InvitationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
}

export enum NotificationChannel {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  TEAMS = 'TEAMS',
  PUSH = 'PUSH',
  DESKTOP = 'DESKTOP',
}

export enum PermissionAction {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
  DELETE = 'DELETE',
  CREATE_TASKS = 'CREATE_TASKS',
  UPLOAD_DOCUMENTS = 'UPLOAD_DOCUMENTS',
  APPROVE_TASKS = 'APPROVE_TASKS',
}

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  [UserRole.SUPER_ADMIN]: ['*'],
  [UserRole.MANAGER]: [
    'projects:create',
    'projects:read',
    'projects:update',
    'projects:delete',
    'entities:create',
    'entities:read',
    'entities:update',
    'tasks:create',
    'tasks:read',
    'tasks:update',
    'tasks:assign',
    'teams:create',
    'teams:read',
    'teams:update',
    'users:invite',
    'users:read',
    'reports:read',
    'files:upload',
    'milestones:create',
  ],
  [UserRole.TEAM_LEAD]: [
    'projects:read',
    'entities:read',
    'tasks:create',
    'tasks:read',
    'tasks:update',
    'tasks:assign',
    'tasks:approve',
    'teams:read',
    'users:read',
    'files:upload',
  ],
  [UserRole.EMPLOYEE]: [
    'projects:read',
    'entities:read',
    'tasks:read',
    'tasks:update_own',
    'tasks:comment',
    'files:upload',
    'teams:read',
  ],
};

export const DEFAULT_IMPLEMENTATION_TASKS = [
  { title: 'Kickoff Meeting', estimatedHours: 4, priority: TaskPriority.HIGH },
  { title: 'Requirement Gathering', estimatedHours: 16, priority: TaskPriority.HIGH },
  { title: 'Configuration', estimatedHours: 40, priority: TaskPriority.MEDIUM },
  { title: 'Testing', estimatedHours: 24, priority: TaskPriority.HIGH },
  { title: 'Training', estimatedHours: 16, priority: TaskPriority.MEDIUM },
  { title: 'Go Live', estimatedHours: 8, priority: TaskPriority.CRITICAL },
  { title: 'Hypercare', estimatedHours: 40, priority: TaskPriority.HIGH },
  { title: 'Closure', estimatedHours: 8, priority: TaskPriority.MEDIUM },
] as const;

export const DASHBOARD_WIDGETS = [
  'totalProjects',
  'activeProjects',
  'delayedProjects',
  'completedProjects',
  'totalTasks',
  'pendingTasks',
  'overdueTasks',
  'todaysTasks',
  'highPriorityTasks',
  'teamPerformance',
  'personalPerformance',
  'projectProgressChart',
  'employeeProductivityChart',
  'taskCompletionChart',
  'priorityDistributionChart',
  'monthlyPerformanceChart',
  'countryWiseProjectsChart',
  'recentActivities',
  'notifications',
  'calendar',
  'upcomingDeadlines',
] as const;

export type DashboardWidget = (typeof DASHBOARD_WIDGETS)[number];

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
