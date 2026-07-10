export type UserRole = 'SUPER_ADMIN' | 'MANAGER' | 'TEAM_LEAD' | 'EMPLOYEE';

export type TaskStatus =
  | 'NEW'
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'WAITING'
  | 'BLOCKED'
  | 'COMPLETED'
  | 'CLOSED'
  | 'REJECTED'
  | 'CANCELLED';

export type TaskPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type TaskSource = 'MANUAL' | 'PROJECT' | 'EMAIL' | 'TEAMS' | 'EXCEL_IMPORT' | 'API' | 'RECURRING_TASK' | 'TEMPLATE';

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'DELAYED' | 'COMPLETED' | 'CANCELLED';

export type ProjectPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  profilePictureUrl?: string | null;
  designation?: string | null;
  departmentId?: string | null;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  customerName?: string | null;
  client?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  projectManagerId?: string | null;
  projectManager?: { id: string; name: string; profilePictureUrl?: string | null } | null;
  status: ProjectStatus;
  type?: string | null;
  priority: ProjectPriority;
  budget?: string | number | null;
  currency?: string | null;
  progressPercent: number;
  description?: string | null;
  color?: string | null;
  logoUrl?: string | null;
  modulesIncluded: string[];
  tags: string[];
  notes?: string | null;
  members?: { id: string; userId: string; canEdit: boolean; canApproveTasks: boolean; user: { id: string; name: string; role: UserRole; profilePictureUrl?: string | null } }[];
  teamAccess?: { team: { id: string; name: string; color?: string | null } }[];
  entities?: ProjectEntity[];
  milestones?: Milestone[];
  _count?: { tasks: number; entities: number };
  createdAt: string;
}

export interface ProjectEntity {
  id: string;
  projectId: string;
  name: string;
  code: string;
  country?: string | null;
  timezone?: string | null;
  currency?: string | null;
  language?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'COMPLETED';
  ownerId?: string | null;
  owner?: { id: string; name: string } | null;
  description?: string | null;
  notes?: string | null;
  _count?: { tasks: number };
}

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  dueDate?: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'ACHIEVED' | 'MISSED';
  _count?: { tasks: number };
}

export interface Task {
  id: string;
  taskNumber: string;
  title: string;
  description?: string | null;
  projectId?: string | null;
  project?: { id: string; name: string; code: string; color?: string | null } | null;
  entityId?: string | null;
  entity?: { id: string; name: string; code: string } | null;
  moduleName?: string | null;
  sprintName?: string | null;
  taskType: string;
  milestoneId?: string | null;
  parentTaskId?: string | null;
  assigneeId?: string | null;
  assignee?: { id: string; name: string; profilePictureUrl?: string | null } | null;
  reporterId?: string | null;
  reporter?: { id: string; name: string } | null;
  createdById: string;
  createdBy?: { id: string; name: string } | null;
  teamId?: string | null;
  team?: { id: string; name: string; color?: string | null } | null;
  isTeamTask: boolean;
  startDate?: string | null;
  dueDate?: string | null;
  estimatedHours?: string | number | null;
  actualHours?: string | number | null;
  priority: TaskPriority;
  status: TaskStatus;
  source: TaskSource;
  tags: string[];
  approvalRequired: boolean;
  approvedById?: string | null;
  completionPercent: number;
  createdAt: string;
  updatedAt: string;
  closedAt?: string | null;
  checklistItems?: { id: string; title: string; isDone: boolean; order: number }[];
  comments?: TaskComment[];
  _count?: { comments: number; attachments: number; subtasks: number };
}

export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string;
  author: { id: string; name: string; profilePictureUrl?: string | null };
  body: string;
  mentions: string[];
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string | null;
  managerId?: string | null;
  manager?: { id: string; name: string; profilePictureUrl?: string | null } | null;
  color?: string | null;
  status: 'ACTIVE' | 'ARCHIVED';
  members: { id: string; userId: string; user: { id: string; name: string; profilePictureUrl?: string | null; role: UserRole } }[];
  _count?: { tasks: number };
  createdAt: string;
}

export interface Employee {
  id: string;
  employeeId?: string | null;
  name: string;
  email: string;
  role: UserRole;
  status: 'ACTIVE' | 'INVITED' | 'DISABLED';
  departmentId?: string | null;
  department?: { id: string; name: string } | null;
  designation?: string | null;
  country?: string | null;
  timezone?: string | null;
  reportingManagerId?: string | null;
  reportingManager?: { id: string; name: string } | null;
  profilePictureUrl?: string | null;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}
