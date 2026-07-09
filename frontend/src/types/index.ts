// ============================================================
// Core Types for Enterprise Task Management System
// ============================================================

export type UserRole = 'super_admin' | 'manager' | 'team_lead' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  designation?: string;
  country?: string;
  timezone?: string;
  reportingManager?: string;
  status: 'active' | 'inactive' | 'invited';
  avatar?: string;
  employeeId?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export type ProjectStatus = 'active' | 'on_hold' | 'completed' | 'delayed' | 'cancelled' | 'planning';
export type ProjectPriority = 'critical' | 'high' | 'medium' | 'low';
export type ProjectType = 'implementation' | 'support' | 'consulting' | 'development' | 'maintenance';

export interface Project {
  id: string;
  name: string;
  code: string;
  customerName: string;
  client?: string;
  country: string;
  state?: string;
  city?: string;
  startDate: string;
  endDate: string;
  manager: string;
  managerId: string;
  status: ProjectStatus;
  type: ProjectType;
  priority: ProjectPriority;
  budget?: number;
  currency?: string;
  progress: number;
  description?: string;
  color: string;
  logo?: string;
  attachments?: string[];
  modulesIncluded?: string[];
  employeeIds?: string[];
  departments?: string[];
  tags?: string[];
  notes?: string;
  totalTasks: number;
  completedTasks: number;
  createdAt: string;
  updatedAt: string;
}

export interface Entity {
  id: string;
  projectId: string;
  name: string;
  code: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'completed';
  owner: string;
  ownerId: string;
  description?: string;
  attachments?: string[];
  employeeIds?: string[];
  notes?: string;
  createdAt: string;
}

export type TaskStatus = 
  | 'new' | 'open' | 'assigned' | 'in_progress' 
  | 'waiting' | 'blocked' | 'completed' | 'closed' 
  | 'rejected' | 'cancelled';

export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';

export type TaskSource = 
  | 'manual' | 'project' | 'email' | 'teams' 
  | 'excel_import' | 'api' | 'recurring';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TaskComment {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  attachments?: string[];
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  userId: string;
  userName: string;
  hours: number;
  description?: string;
  date: string;
}

export interface Task {
  id: string;
  taskId: string;
  title: string;
  description?: string;
  projectId: string;
  projectName: string;
  entityId?: string;
  module?: string;
  sprint?: string;
  type: 'task' | 'bug' | 'feature' | 'story' | 'epic' | 'milestone';
  milestone?: string;
  parentTaskId?: string;
  subtaskIds?: string[];
  assigneeId: string;
  assigneeName: string;
  assigneeAvatar?: string;
  reporterId: string;
  reporterName: string;
  createdById: string;
  createdByName: string;
  dueDate: string;
  startDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  priority: TaskPriority;
  status: TaskStatus;
  source: TaskSource;
  tags?: string[];
  attachments?: string[];
  comments?: TaskComment[];
  checklist?: ChecklistItem[];
  dependencies?: string[];
  reminder?: string;
  isRecurring?: boolean;
  recurringPattern?: string;
  approvalRequired?: boolean;
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  completionPercent: number;
  timeEntries?: TimeEntry[];
  linkedEmailId?: string;
  linkedTeamsMessageId?: string;
  teamId?: string;
  isTeamTask?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  managerId: string;
  managerName: string;
  memberIds: string[];
  members?: User[];
  projectIds?: string[];
  status: 'active' | 'inactive';
  color: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'task_assigned' | 'comment_added' | 'due_tomorrow' | 'task_completed' | 'approval_required' | 'overdue' | 'project_updated' | 'mention';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: 'created' | 'updated' | 'deleted' | 'viewed';
  entityType: 'project' | 'task' | 'entity' | 'user' | 'team';
  entityId: string;
  entityName: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface DashboardWidget {
  id: string;
  type: 'stat' | 'chart' | 'list' | 'calendar';
  title: string;
  enabled: boolean;
  position: number;
  size: 'small' | 'medium' | 'large';
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  delayedProjects: number;
  completedProjects: number;
  totalTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  todaysTasks: number;
  highPriorityTasks: number;
  teamPerformance: number;
  personalPerformance: number;
}

export interface Report {
  id: string;
  type: 'project' | 'employee' | 'task_completion' | 'delayed' | 'timeline' | 'resource' | 'country' | 'department';
  title: string;
  generatedAt: string;
  filters?: Record<string, unknown>;
  data: unknown;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  type: 'task' | 'milestone' | 'leave' | 'meeting' | 'deadline';
  color?: string;
  projectId?: string;
  taskId?: string;
  allDay?: boolean;
}

export interface EmailIntegration {
  id: string;
  email: string;
  provider: 'outlook';
  connected: boolean;
  lastSync?: string;
}

export interface TeamsIntegration {
  id: string;
  teamName: string;
  connected: boolean;
  webhookUrl?: string;
}

export type ViewMode = 'list' | 'kanban' | 'timeline' | 'calendar' | 'grid';

export interface FilterOptions {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  assigneeId?: string;
  projectId?: string;
  dueDate?: { from?: string; to?: string };
  search?: string;
  tags?: string[];
  source?: TaskSource[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export interface Permission {
  view: boolean;
  edit: boolean;
  delete: boolean;
  createTasks: boolean;
  uploadDocuments: boolean;
  approveTasks: boolean;
}

export interface Sprint {
  id: string;
  name: string;
  projectId: string;
  startDate: string;
  endDate: string;
  status: 'planning' | 'active' | 'completed';
  goal?: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  dueDate: string;
  status: 'pending' | 'completed' | 'overdue';
  description?: string;
  taskIds?: string[];
}
