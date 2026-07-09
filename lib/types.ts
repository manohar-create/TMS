export type Role = "Super Admin" | "Manager" | "Team Lead" | "Employee";

export type ProjectStatus = "Planning" | "Active" | "Delayed" | "Completed" | "On Hold";

export type Priority = "Critical" | "High" | "Medium" | "Low";

export type TaskStatus =
  | "New"
  | "Open"
  | "Assigned"
  | "In Progress"
  | "Waiting"
  | "Blocked"
  | "Completed"
  | "Closed"
  | "Rejected"
  | "Cancelled";

export type TaskSource =
  | "Manual"
  | "Project"
  | "Email"
  | "Microsoft Teams"
  | "Excel Import"
  | "API"
  | "Recurring Task";

export interface Employee {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  country: string;
  timezone: string;
  reportingManager: string;
  role: Role;
  status: "Invited" | "Active" | "Suspended";
  avatar: string;
  utilization: number;
}

export interface ProjectEntity {
  id: string;
  name: string;
  code: string;
  country: string;
  timezone: string;
  currency: string;
  language: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  owner: string;
  visibleTo: string[];
  notes: string;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  customerName: string;
  client: string;
  location: {
    country: string;
    state: string;
    city: string;
  };
  startDate: string;
  endDate: string;
  manager: string;
  status: ProjectStatus;
  type: string;
  priority: Priority;
  budget: number;
  currency: string;
  progress: number;
  description: string;
  color: string;
  modulesIncluded: string[];
  departments: string[];
  tags: string[];
  visibleTo: string[];
  permissions: string[];
  entities: ProjectEntity[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  entityId?: string;
  module: string;
  sprint: string;
  type: string;
  milestone: string;
  parentTask?: string;
  assignee: string;
  reporter: string;
  createdBy: string;
  startDate: string;
  dueDate: string;
  estimatedHours: number;
  actualHours: number;
  priority: Priority;
  status: TaskStatus;
  source: TaskSource;
  tags: string[];
  completion: number;
  approvalRequired: boolean;
  recurring: boolean;
  teamTask: boolean;
  checklist: ChecklistItem[];
  dependencies: string[];
  comments: number;
  attachments: number;
}

export interface Team {
  id: string;
  name: string;
  description: string;
  manager: string;
  members: string[];
  createdDate: string;
  status: "Active" | "Archived";
  color: string;
}

export interface Activity {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  source: TaskSource | "System";
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  channel: "Email" | "Microsoft Teams" | "In-App" | "Push" | "Desktop";
  severity: "info" | "warning" | "success";
}

export interface DashboardSettings {
  enabledWidgets: string[];
  theme: "light" | "dark" | "system";
  language: string;
  workingHours: {
    start: string;
    end: string;
  };
}
