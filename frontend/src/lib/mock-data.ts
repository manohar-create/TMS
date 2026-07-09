import type { 
  User, Project, Entity, Task, Team, Notification, 
  DashboardStats, CalendarEvent, AuditLog, TaskComment,
  ChecklistItem, Milestone, Sprint
} from '@/types';

// ============================================================
// Mock Users
// ============================================================
export const mockUsers: User[] = [
  {
    id: 'u1', name: 'Alex Johnson', email: 'alex@company.com', role: 'super_admin',
    department: 'IT', designation: 'System Administrator', country: 'United States',
    timezone: 'America/New_York', status: 'active', employeeId: 'EMP001',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex'
  },
  {
    id: 'u2', name: 'Sarah Williams', email: 'sarah@company.com', role: 'manager',
    department: 'Project Management', designation: 'Senior Project Manager', country: 'United Kingdom',
    timezone: 'Europe/London', status: 'active', employeeId: 'EMP002',
    reportingManager: 'u1', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah'
  },
  {
    id: 'u3', name: 'Michael Chen', email: 'michael@company.com', role: 'team_lead',
    department: 'SAP Consulting', designation: 'SAP Team Lead', country: 'Singapore',
    timezone: 'Asia/Singapore', status: 'active', employeeId: 'EMP003',
    reportingManager: 'u2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=michael'
  },
  {
    id: 'u4', name: 'Priya Patel', email: 'priya@company.com', role: 'employee',
    department: 'SAP Consulting', designation: 'SAP Consultant', country: 'India',
    timezone: 'Asia/Kolkata', status: 'active', employeeId: 'EMP004',
    reportingManager: 'u3', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya'
  },
  {
    id: 'u5', name: 'James Wilson', email: 'james@company.com', role: 'employee',
    department: 'HR', designation: 'HR Specialist', country: 'Australia',
    timezone: 'Australia/Sydney', status: 'active', employeeId: 'EMP005',
    reportingManager: 'u2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james'
  },
  {
    id: 'u6', name: 'Emma Brown', email: 'emma@company.com', role: 'employee',
    department: 'Finance', designation: 'Finance Analyst', country: 'Germany',
    timezone: 'Europe/Berlin', status: 'active', employeeId: 'EMP006',
    reportingManager: 'u2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma'
  },
  {
    id: 'u7', name: 'David Lee', email: 'david@company.com', role: 'team_lead',
    department: 'Development', designation: 'Tech Lead', country: 'South Korea',
    timezone: 'Asia/Seoul', status: 'active', employeeId: 'EMP007',
    reportingManager: 'u2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=david'
  },
];

export const currentUser: User = mockUsers[0];

// ============================================================
// Mock Projects
// ============================================================
export const mockProjects: Project[] = [
  {
    id: 'p1', name: 'SAP SuccessFactors Implementation', code: 'SAP-SF-001',
    customerName: 'Global Manufacturing Corp', client: 'GMC Ltd',
    country: 'Singapore', state: '', city: 'Singapore City',
    startDate: '2024-01-15', endDate: '2024-12-31',
    manager: 'Sarah Williams', managerId: 'u2',
    status: 'active', type: 'implementation', priority: 'critical',
    budget: 850000, currency: 'USD', progress: 65,
    description: 'Full SAP SuccessFactors suite implementation across 3 countries including Singapore, India and Australia.',
    color: '#6366f1', totalTasks: 124, completedTasks: 81,
    employeeIds: ['u2', 'u3', 'u4', 'u5'],
    departments: ['SAP Consulting', 'HR', 'Finance'],
    tags: ['SAP', 'HCM', 'Cloud', 'Enterprise'],
    modulesIncluded: ['Employee Central', 'Recruiting', 'Onboarding', 'Performance', 'Learning'],
    createdAt: '2024-01-10', updatedAt: '2024-07-01'
  },
  {
    id: 'p2', name: 'Microsoft 365 Migration', code: 'M365-002',
    customerName: 'TechStart Solutions', client: 'TechStart Inc',
    country: 'United States', state: 'California', city: 'San Francisco',
    startDate: '2024-03-01', endDate: '2024-09-30',
    manager: 'Sarah Williams', managerId: 'u2',
    status: 'active', type: 'implementation', priority: 'high',
    budget: 320000, currency: 'USD', progress: 45,
    description: 'Complete Microsoft 365 migration including Exchange, SharePoint, Teams and Azure AD.',
    color: '#0ea5e9', totalTasks: 78, completedTasks: 35,
    employeeIds: ['u2', 'u7'],
    departments: ['Development', 'IT'],
    tags: ['Microsoft', 'Cloud', 'Migration'],
    modulesIncluded: ['Exchange', 'SharePoint', 'Teams', 'Azure AD'],
    createdAt: '2024-02-20', updatedAt: '2024-06-28'
  },
  {
    id: 'p3', name: 'Oracle ERP Upgrade', code: 'ORA-ERP-003',
    customerName: 'Retail Mega Corp', client: 'RMC Holdings',
    country: 'Australia', state: 'New South Wales', city: 'Sydney',
    startDate: '2023-06-01', endDate: '2024-05-31',
    manager: 'Sarah Williams', managerId: 'u2',
    status: 'delayed', type: 'implementation', priority: 'high',
    budget: 1200000, currency: 'AUD', progress: 78,
    description: 'Oracle ERP version upgrade from 11i to R12.2 for Retail Mega Corp.',
    color: '#f59e0b', totalTasks: 156, completedTasks: 122,
    employeeIds: ['u2', 'u3', 'u5', 'u6'],
    departments: ['Finance', 'Operations'],
    tags: ['Oracle', 'ERP', 'Upgrade'],
    modulesIncluded: ['Finance', 'Supply Chain', 'HR', 'CRM'],
    createdAt: '2023-05-15', updatedAt: '2024-07-02'
  },
  {
    id: 'p4', name: 'ServiceNow ITSM Setup', code: 'SNW-ITSM-004',
    customerName: 'Banking Corp International', client: 'BCI Group',
    country: 'India', state: 'Maharashtra', city: 'Mumbai',
    startDate: '2024-05-01', endDate: '2024-11-30',
    manager: 'Sarah Williams', managerId: 'u2',
    status: 'active', type: 'implementation', priority: 'medium',
    budget: 450000, currency: 'USD', progress: 30,
    description: 'ServiceNow ITSM platform setup and configuration for BCI Group India operations.',
    color: '#10b981', totalTasks: 89, completedTasks: 27,
    employeeIds: ['u2', 'u4', 'u7'],
    departments: ['IT', 'Operations'],
    tags: ['ServiceNow', 'ITSM', 'ITIL'],
    modulesIncluded: ['Incident Management', 'Change Management', 'CMDB', 'Service Catalog'],
    createdAt: '2024-04-20', updatedAt: '2024-07-01'
  },
  {
    id: 'p5', name: 'Workday HCM Implementation', code: 'WKD-HCM-005',
    customerName: 'FinTech Global', client: 'FinTech Global Ltd',
    country: 'United Kingdom', state: 'England', city: 'London',
    startDate: '2024-02-15', endDate: '2024-10-31',
    manager: 'Sarah Williams', managerId: 'u2',
    status: 'completed', type: 'implementation', priority: 'high',
    budget: 680000, currency: 'GBP', progress: 100,
    description: 'Workday HCM full suite implementation for FinTech Global UK operations.',
    color: '#8b5cf6', totalTasks: 95, completedTasks: 95,
    employeeIds: ['u2', 'u5', 'u6'],
    departments: ['HR', 'Finance'],
    tags: ['Workday', 'HCM', 'Cloud'],
    modulesIncluded: ['Core HCM', 'Payroll', 'Benefits', 'Absence'],
    createdAt: '2024-02-01', updatedAt: '2024-07-03'
  },
];

// ============================================================
// Mock Entities
// ============================================================
export const mockEntities: Entity[] = [
  {
    id: 'e1', projectId: 'p1', name: 'Singapore Entity', code: 'SGP-001',
    country: 'Singapore', timezone: 'Asia/Singapore', currency: 'SGD',
    language: 'English', startDate: '2024-01-15', endDate: '2024-12-31',
    status: 'active', owner: 'Michael Chen', ownerId: 'u3',
    description: 'SAP SuccessFactors implementation for Singapore operations',
    createdAt: '2024-01-15'
  },
  {
    id: 'e2', projectId: 'p1', name: 'India Entity', code: 'IND-001',
    country: 'India', timezone: 'Asia/Kolkata', currency: 'INR',
    language: 'English', startDate: '2024-02-01', endDate: '2024-12-31',
    status: 'active', owner: 'Priya Patel', ownerId: 'u4',
    description: 'SAP SuccessFactors implementation for India operations',
    createdAt: '2024-02-01'
  },
  {
    id: 'e3', projectId: 'p1', name: 'Australia Entity', code: 'AUS-001',
    country: 'Australia', timezone: 'Australia/Sydney', currency: 'AUD',
    language: 'English', startDate: '2024-03-01', endDate: '2024-12-31',
    status: 'active', owner: 'James Wilson', ownerId: 'u5',
    description: 'SAP SuccessFactors implementation for Australia operations',
    createdAt: '2024-03-01'
  },
];

// ============================================================
// Mock Comments
// ============================================================
const mockComments: TaskComment[] = [
  {
    id: 'c1', taskId: 't1', userId: 'u2', userName: 'Sarah Williams',
    content: 'Please ensure all configuration documents are ready before the kickoff.',
    createdAt: '2024-07-01T10:00:00Z'
  },
  {
    id: 'c2', taskId: 't1', userId: 'u3', userName: 'Michael Chen',
    content: 'Understood. I will have everything prepared by EOD Friday.',
    createdAt: '2024-07-01T11:30:00Z'
  },
];

const mockChecklist: ChecklistItem[] = [
  { id: 'cl1', text: 'Prepare project charter', completed: true },
  { id: 'cl2', text: 'Schedule kickoff meeting', completed: true },
  { id: 'cl3', text: 'Send invitations to stakeholders', completed: false },
  { id: 'cl4', text: 'Prepare agenda', completed: false },
];

// ============================================================
// Mock Tasks
// ============================================================
export const mockTasks: Task[] = [
  {
    id: 't1', taskId: 'TSK-001', title: 'Project Kickoff Meeting',
    description: 'Organize and conduct the project kickoff meeting with all stakeholders. Prepare agenda and meeting materials.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    entityId: 'e1', module: 'Employee Central', sprint: 'Sprint 1',
    type: 'task', milestone: 'Phase 1 - Kickoff',
    assigneeId: 'u3', assigneeName: 'Michael Chen',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-07-15', startDate: '2024-07-10',
    estimatedHours: 8, actualHours: 6,
    priority: 'high', status: 'in_progress', source: 'project',
    tags: ['kickoff', 'meeting', 'milestone'],
    comments: mockComments, checklist: mockChecklist,
    completionPercent: 60, approvalRequired: false,
    createdAt: '2024-07-01', updatedAt: '2024-07-05'
  },
  {
    id: 't2', taskId: 'TSK-002', title: 'Requirements Gathering - Employee Central',
    description: 'Gather all functional requirements for Employee Central module including org structure, job profiles, and employee data.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    entityId: 'e1', module: 'Employee Central',
    type: 'task', parentTaskId: 't1',
    assigneeId: 'u4', assigneeName: 'Priya Patel',
    reporterId: 'u3', reporterName: 'Michael Chen',
    createdById: 'u3', createdByName: 'Michael Chen',
    dueDate: '2024-07-20', startDate: '2024-07-08',
    estimatedHours: 40, actualHours: 20,
    priority: 'critical', status: 'in_progress', source: 'project',
    tags: ['requirements', 'EC', 'discovery'],
    checklist: [
      { id: 'cl5', text: 'Interview HR stakeholders', completed: true },
      { id: 'cl6', text: 'Document org structure', completed: true },
      { id: 'cl7', text: 'Map job profiles', completed: false },
      { id: 'cl8', text: 'Validate with client', completed: false },
    ],
    completionPercent: 45, approvalRequired: true, approvalStatus: 'pending',
    createdAt: '2024-07-02', updatedAt: '2024-07-07'
  },
  {
    id: 't3', taskId: 'TSK-003', title: 'SAP Configuration - Singapore Entity',
    description: 'Configure SAP SuccessFactors for Singapore entity including localization, pay structures and statutory compliance.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    entityId: 'e1', module: 'Employee Central',
    type: 'task',
    assigneeId: 'u3', assigneeName: 'Michael Chen',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-08-15', startDate: '2024-07-22',
    estimatedHours: 80, actualHours: 0,
    priority: 'high', status: 'new', source: 'project',
    tags: ['configuration', 'Singapore', 'localization'],
    completionPercent: 0,
    createdAt: '2024-07-01', updatedAt: '2024-07-01'
  },
  {
    id: 't4', taskId: 'TSK-004', title: 'Review Email from Client - New Module Request',
    description: 'Client emailed requesting addition of Time & Attendance module. Review requirements and prepare change request.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    type: 'task',
    assigneeId: 'u2', assigneeName: 'Sarah Williams',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-07-10', startDate: '2024-07-08',
    estimatedHours: 4, actualHours: 0,
    priority: 'high', status: 'open', source: 'email',
    tags: ['email', 'change-request', 'T&A'],
    completionPercent: 0,
    linkedEmailId: 'email-001',
    createdAt: '2024-07-05', updatedAt: '2024-07-05'
  },
  {
    id: 't5', taskId: 'TSK-005', title: 'UAT Testing - Recruiting Module',
    description: 'Conduct User Acceptance Testing for the Recruiting module. Prepare test scripts and coordinate with HR team.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    entityId: 'e2', module: 'Recruiting',
    type: 'task',
    assigneeId: 'u4', assigneeName: 'Priya Patel',
    reporterId: 'u3', reporterName: 'Michael Chen',
    createdById: 'u3', createdByName: 'Michael Chen',
    dueDate: '2024-07-05', startDate: '2024-07-01',
    estimatedHours: 24, actualHours: 24,
    priority: 'critical', status: 'overdue' as never, source: 'project',
    tags: ['UAT', 'testing', 'recruiting'],
    completionPercent: 80,
    createdAt: '2024-06-25', updatedAt: '2024-07-06'
  },
  {
    id: 't6', taskId: 'TSK-006', title: 'Employee Training - Self Service Portal',
    description: 'Conduct end-user training sessions for the Employee Self Service portal.',
    projectId: 'p1', projectName: 'SAP SuccessFactors Implementation',
    type: 'task',
    assigneeId: 'u5', assigneeName: 'James Wilson',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-09-30', startDate: '2024-09-15',
    estimatedHours: 32, actualHours: 0,
    priority: 'medium', status: 'new', source: 'project',
    tags: ['training', 'ESS', 'end-user'],
    completionPercent: 0,
    createdAt: '2024-07-01', updatedAt: '2024-07-01'
  },
  {
    id: 't7', taskId: 'TSK-007', title: 'M365 Exchange Migration Planning',
    description: 'Plan the Exchange Online migration including MX records cutover, migration batches and testing.',
    projectId: 'p2', projectName: 'Microsoft 365 Migration',
    module: 'Exchange',
    type: 'task',
    assigneeId: 'u7', assigneeName: 'David Lee',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-07-25', startDate: '2024-07-10',
    estimatedHours: 20, actualHours: 8,
    priority: 'high', status: 'in_progress', source: 'project',
    tags: ['Exchange', 'migration', 'planning'],
    completionPercent: 40,
    createdAt: '2024-07-03', updatedAt: '2024-07-08'
  },
  {
    id: 't8', taskId: 'TSK-008', title: 'Azure AD Configuration',
    description: 'Configure Azure Active Directory with hybrid identity, conditional access policies and MFA.',
    projectId: 'p2', projectName: 'Microsoft 365 Migration',
    module: 'Azure AD',
    type: 'task',
    assigneeId: 'u7', assigneeName: 'David Lee',
    reporterId: 'u2', reporterName: 'Sarah Williams',
    createdById: 'u2', createdByName: 'Sarah Williams',
    dueDate: '2024-07-30', startDate: '2024-07-15',
    estimatedHours: 30, actualHours: 0,
    priority: 'critical', status: 'assigned', source: 'project',
    tags: ['Azure', 'AD', 'identity', 'MFA'],
    completionPercent: 0,
    createdAt: '2024-07-03', updatedAt: '2024-07-03'
  },
  {
    id: 't9', taskId: 'TSK-009', title: 'Oracle Data Migration Scripts',
    description: 'Develop and test data migration scripts for financial data from Oracle 11i to R12.2.',
    projectId: 'p3', projectName: 'Oracle ERP Upgrade',
    module: 'Finance',
    type: 'task',
    assigneeId: 'u6', assigneeName: 'Emma Brown',
    reporterId: 'u3', reporterName: 'Michael Chen',
    createdById: 'u3', createdByName: 'Michael Chen',
    dueDate: '2024-06-30', startDate: '2024-06-01',
    estimatedHours: 60, actualHours: 65,
    priority: 'critical', status: 'completed', source: 'project',
    tags: ['Oracle', 'migration', 'scripts', 'finance'],
    completionPercent: 100,
    createdAt: '2024-05-20', updatedAt: '2024-07-02'
  },
  {
    id: 't10', taskId: 'TSK-010', title: 'Teams Integration - Task Suggestion',
    description: 'A Teams message was detected with action item: "Please configure the reporting dashboard by Friday"',
    projectId: 'p4', projectName: 'ServiceNow ITSM Setup',
    type: 'task',
    assigneeId: 'u4', assigneeName: 'Priya Patel',
    reporterId: 'u4', reporterName: 'Priya Patel',
    createdById: 'u4', createdByName: 'Priya Patel',
    dueDate: '2024-07-12', startDate: '2024-07-09',
    estimatedHours: 8, actualHours: 0,
    priority: 'high', status: 'open', source: 'teams',
    tags: ['teams', 'reporting', 'dashboard'],
    completionPercent: 0,
    linkedTeamsMessageId: 'teams-msg-001',
    createdAt: '2024-07-09', updatedAt: '2024-07-09'
  },
];

// ============================================================
// Mock Teams
// ============================================================
export const mockTeams: Team[] = [
  {
    id: 'tm1', name: 'SAP Implementation Team', description: 'Core team for SAP SuccessFactors implementation',
    managerId: 'u2', managerName: 'Sarah Williams',
    memberIds: ['u2', 'u3', 'u4', 'u5'],
    projectIds: ['p1'], status: 'active', color: '#6366f1',
    createdAt: '2024-01-15'
  },
  {
    id: 'tm2', name: 'Cloud Migration Squad', description: 'Microsoft 365 and Azure migration specialists',
    managerId: 'u2', managerName: 'Sarah Williams',
    memberIds: ['u2', 'u7'],
    projectIds: ['p2'], status: 'active', color: '#0ea5e9',
    createdAt: '2024-03-01'
  },
  {
    id: 'tm3', name: 'Finance Systems Team', description: 'Oracle ERP and finance systems team',
    managerId: 'u2', managerName: 'Sarah Williams',
    memberIds: ['u2', 'u3', 'u5', 'u6'],
    projectIds: ['p3'], status: 'active', color: '#f59e0b',
    createdAt: '2023-06-01'
  },
];

// ============================================================
// Mock Notifications
// ============================================================
export const mockNotifications: Notification[] = [
  {
    id: 'n1', userId: 'u1', type: 'task_assigned', read: false,
    title: 'Task Assigned to You',
    message: 'You have been assigned: "Review Email from Client - New Module Request"',
    link: '/tasks/t4', createdAt: '2024-07-09T08:00:00Z'
  },
  {
    id: 'n2', userId: 'u1', type: 'overdue', read: false,
    title: 'Overdue Task Alert',
    message: 'Task "UAT Testing - Recruiting Module" is overdue by 4 days',
    link: '/tasks/t5', createdAt: '2024-07-09T07:00:00Z'
  },
  {
    id: 'n3', userId: 'u1', type: 'comment_added', read: true,
    title: 'New Comment',
    message: 'Michael Chen commented on "Project Kickoff Meeting"',
    link: '/tasks/t1', createdAt: '2024-07-09T06:30:00Z'
  },
  {
    id: 'n4', userId: 'u1', type: 'due_tomorrow', read: false,
    title: 'Due Tomorrow',
    message: 'Task "M365 Exchange Migration Planning" is due tomorrow',
    link: '/tasks/t7', createdAt: '2024-07-09T06:00:00Z'
  },
  {
    id: 'n5', userId: 'u1', type: 'approval_required', read: false,
    title: 'Approval Required',
    message: 'Task "Requirements Gathering - Employee Central" needs your approval',
    link: '/tasks/t2', createdAt: '2024-07-08T16:00:00Z'
  },
  {
    id: 'n6', userId: 'u1', type: 'project_updated', read: true,
    title: 'Project Updated',
    message: 'Project "Oracle ERP Upgrade" status changed to Delayed',
    link: '/projects/p3', createdAt: '2024-07-08T14:00:00Z'
  },
];

// ============================================================
// Mock Dashboard Stats
// ============================================================
export const mockDashboardStats: DashboardStats = {
  totalProjects: 5,
  activeProjects: 3,
  delayedProjects: 1,
  completedProjects: 1,
  totalTasks: 542,
  pendingTasks: 287,
  overdueTasks: 23,
  todaysTasks: 8,
  highPriorityTasks: 41,
  teamPerformance: 78,
  personalPerformance: 85,
};

// ============================================================
// Mock Calendar Events
// ============================================================
export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: 'ev1', title: 'Project Kickoff Meeting', type: 'task',
    start: '2024-07-10', end: '2024-07-15', color: '#6366f1',
    projectId: 'p1', taskId: 't1'
  },
  {
    id: 'ev2', title: 'Requirements Gathering Deadline', type: 'deadline',
    start: '2024-07-20', color: '#f59e0b', projectId: 'p1'
  },
  {
    id: 'ev3', title: 'Phase 1 Milestone', type: 'milestone',
    start: '2024-07-31', color: '#8b5cf6', projectId: 'p1', allDay: true
  },
  {
    id: 'ev4', title: 'M365 Planning Due', type: 'task',
    start: '2024-07-25', color: '#0ea5e9', projectId: 'p2', taskId: 't7'
  },
  {
    id: 'ev5', title: 'Team Standup', type: 'meeting',
    start: '2024-07-09T09:00:00', end: '2024-07-09T09:30:00', color: '#10b981'
  },
];

// ============================================================
// Mock Audit Logs
// ============================================================
export const mockAuditLogs: AuditLog[] = [
  {
    id: 'al1', userId: 'u2', userName: 'Sarah Williams',
    action: 'created', entityType: 'task', entityId: 't4',
    entityName: 'Review Email from Client - New Module Request',
    newValue: { status: 'open', priority: 'high' },
    ipAddress: '192.168.1.100', createdAt: '2024-07-05T10:30:00Z'
  },
  {
    id: 'al2', userId: 'u3', userName: 'Michael Chen',
    action: 'updated', entityType: 'task', entityId: 't1',
    entityName: 'Project Kickoff Meeting',
    oldValue: { status: 'open' }, newValue: { status: 'in_progress' },
    ipAddress: '192.168.1.101', createdAt: '2024-07-05T11:00:00Z'
  },
  {
    id: 'al3', userId: 'u2', userName: 'Sarah Williams',
    action: 'updated', entityType: 'project', entityId: 'p3',
    entityName: 'Oracle ERP Upgrade',
    oldValue: { status: 'active' }, newValue: { status: 'delayed' },
    ipAddress: '192.168.1.100', createdAt: '2024-07-08T14:00:00Z'
  },
];

// ============================================================
// Mock Milestones
// ============================================================
export const mockMilestones: Milestone[] = [
  {
    id: 'ms1', projectId: 'p1', name: 'Phase 1 - Discovery Complete',
    dueDate: '2024-07-31', status: 'pending',
    description: 'All requirements gathered and blueprinting complete',
    taskIds: ['t1', 't2']
  },
  {
    id: 'ms2', projectId: 'p1', name: 'Phase 2 - Configuration Complete',
    dueDate: '2024-09-30', status: 'pending',
    description: 'All configurations completed and ready for testing',
    taskIds: ['t3']
  },
  {
    id: 'ms3', projectId: 'p2', name: 'Azure AD Setup Complete',
    dueDate: '2024-07-30', status: 'pending',
    description: 'Azure AD configured and users synchronized',
    taskIds: ['t8']
  },
];

// ============================================================
// Mock Sprints
// ============================================================
export const mockSprints: Sprint[] = [
  {
    id: 'sp1', name: 'Sprint 1 - Kickoff & Discovery', projectId: 'p1',
    startDate: '2024-07-01', endDate: '2024-07-31',
    status: 'active', goal: 'Complete project kickoff and initial requirements gathering'
  },
  {
    id: 'sp2', name: 'Sprint 2 - Configuration', projectId: 'p1',
    startDate: '2024-08-01', endDate: '2024-08-31',
    status: 'planning', goal: 'Complete EC configuration for Singapore entity'
  },
];

// ============================================================
// Chart data helpers
// ============================================================
export const projectProgressData = mockProjects.map(p => ({
  name: p.code,
  progress: p.progress,
  total: p.totalTasks,
  completed: p.completedTasks,
}));

export const taskCompletionData = [
  { month: 'Jan', completed: 45, pending: 20, overdue: 5 },
  { month: 'Feb', completed: 52, pending: 18, overdue: 3 },
  { month: 'Mar', completed: 61, pending: 25, overdue: 8 },
  { month: 'Apr', completed: 48, pending: 22, overdue: 6 },
  { month: 'May', completed: 70, pending: 15, overdue: 4 },
  { month: 'Jun', completed: 65, pending: 28, overdue: 9 },
  { month: 'Jul', completed: 38, pending: 35, overdue: 7 },
];

export const priorityDistributionData = [
  { name: 'Critical', value: 23, color: '#ef4444' },
  { name: 'High', value: 87, color: '#f59e0b' },
  { name: 'Medium', value: 142, color: '#3b82f6' },
  { name: 'Low', value: 95, color: '#10b981' },
];

export const employeeProductivityData = mockUsers.slice(1).map(u => ({
  name: u.name.split(' ')[0],
  completed: Math.floor(Math.random() * 30) + 10,
  inProgress: Math.floor(Math.random() * 15) + 3,
  overdue: Math.floor(Math.random() * 5),
}));

export const monthlyPerformanceData = [
  { month: 'Jan', performance: 72 },
  { month: 'Feb', performance: 68 },
  { month: 'Mar', performance: 80 },
  { month: 'Apr', performance: 75 },
  { month: 'May', performance: 85 },
  { month: 'Jun', performance: 82 },
  { month: 'Jul', performance: 78 },
];

export const countryProjectData = [
  { country: 'Singapore', projects: 3, tasks: 187 },
  { country: 'India', projects: 2, tasks: 142 },
  { country: 'Australia', projects: 2, tasks: 98 },
  { country: 'United States', projects: 2, tasks: 134 },
  { country: 'United Kingdom', projects: 2, tasks: 112 },
  { country: 'Germany', projects: 1, tasks: 45 },
];
