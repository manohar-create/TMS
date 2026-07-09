import type {
  Activity,
  DashboardSettings,
  Employee,
  Notification,
  Project,
  Task,
  TaskSource,
  Team
} from "./types";

export const implementationTaskTemplate = [
  "Kickoff Meeting",
  "Requirement Gathering",
  "Configuration",
  "Testing",
  "Training",
  "Go Live",
  "Hypercare",
  "Closure"
];

export const employees: Employee[] = [
  {
    id: "emp-001",
    name: "Aisha Rahman",
    email: "aisha.rahman@example.com",
    employeeId: "E-1001",
    department: "Implementation",
    designation: "Project Manager",
    country: "Singapore",
    timezone: "Asia/Singapore",
    reportingManager: "Executive Office",
    role: "Manager",
    status: "Active",
    avatar: "AR",
    utilization: 82
  },
  {
    id: "emp-002",
    name: "Michael Tan",
    email: "michael.tan@example.com",
    employeeId: "E-1002",
    department: "SAP",
    designation: "Team Lead",
    country: "Malaysia",
    timezone: "Asia/Kuala_Lumpur",
    reportingManager: "Aisha Rahman",
    role: "Team Lead",
    status: "Active",
    avatar: "MT",
    utilization: 74
  },
  {
    id: "emp-003",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    employeeId: "E-1003",
    department: "Payroll",
    designation: "Functional Consultant",
    country: "India",
    timezone: "Asia/Kolkata",
    reportingManager: "Michael Tan",
    role: "Employee",
    status: "Active",
    avatar: "PN",
    utilization: 68
  },
  {
    id: "emp-004",
    name: "Daniel Smith",
    email: "daniel.smith@example.com",
    employeeId: "E-1004",
    department: "Finance",
    designation: "Solution Architect",
    country: "Australia",
    timezone: "Australia/Sydney",
    reportingManager: "Aisha Rahman",
    role: "Employee",
    status: "Invited",
    avatar: "DS",
    utilization: 51
  }
];

export const projects: Project[] = [
  {
    id: "prj-001",
    name: "SAP SuccessFactors Global Rollout",
    code: "SF-2026-001",
    customerName: "Contoso Holdings",
    client: "Contoso People Operations",
    location: {
      country: "Singapore",
      state: "Central",
      city: "Singapore"
    },
    startDate: "2026-07-01",
    endDate: "2026-12-15",
    manager: "Aisha Rahman",
    status: "Active",
    type: "Implementation",
    priority: "Critical",
    budget: 950000,
    currency: "USD",
    progress: 50,
    description: "Multi-country HR transformation covering HR, payroll, and finance integrations.",
    color: "#6366f1",
    modulesIncluded: ["HR", "Payroll", "Finance", "Analytics"],
    departments: ["Implementation", "SAP", "Payroll", "Finance"],
    tags: ["enterprise", "global", "azure"],
    visibleTo: ["Team A", "HR", "Payroll", "Finance", "emp-001", "emp-002", "emp-003"],
    permissions: ["View", "Edit", "Create Tasks", "Upload Documents", "Approve Tasks"],
    entities: [
      {
        id: "ent-001",
        name: "Singapore",
        code: "SG",
        country: "Singapore",
        timezone: "Asia/Singapore",
        currency: "SGD",
        language: "English",
        startDate: "2026-07-01",
        endDate: "2026-11-15",
        status: "Active",
        owner: "Michael Tan",
        visibleTo: ["SAP Team", "Payroll"],
        notes: "Pilot entity for templates and automation rules."
      },
      {
        id: "ent-002",
        name: "India",
        code: "IN",
        country: "India",
        timezone: "Asia/Kolkata",
        currency: "INR",
        language: "English",
        startDate: "2026-08-01",
        endDate: "2026-12-15",
        status: "Planning",
        owner: "Priya Nair",
        visibleTo: ["Payroll", "Finance"],
        notes: "Payroll statutory requirements pending sign-off."
      }
    ]
  },
  {
    id: "prj-002",
    name: "Microsoft Planner Migration",
    code: "MP-2026-002",
    customerName: "Fabrikam Retail",
    client: "Fabrikam PMO",
    location: {
      country: "Australia",
      state: "New South Wales",
      city: "Sydney"
    },
    startDate: "2026-06-10",
    endDate: "2026-09-30",
    manager: "Aisha Rahman",
    status: "Delayed",
    type: "Migration",
    priority: "High",
    budget: 280000,
    currency: "AUD",
    progress: 38,
    description: "Planner consolidation with Teams and Outlook task ingestion.",
    color: "#14b8a6",
    modulesIncluded: ["Tasks", "Teams", "Email"],
    departments: ["Implementation", "Integration"],
    tags: ["migration", "graph-api"],
    visibleTo: ["Integration", "emp-001", "emp-004"],
    permissions: ["View", "Edit", "Create Tasks", "Upload Documents"],
    entities: [
      {
        id: "ent-003",
        name: "Australia",
        code: "AU",
        country: "Australia",
        timezone: "Australia/Sydney",
        currency: "AUD",
        language: "English",
        startDate: "2026-06-10",
        endDate: "2026-09-30",
        status: "Delayed",
        owner: "Daniel Smith",
        visibleTo: ["Integration"],
        notes: "Waiting for customer tenant admin approval."
      }
    ]
  }
];

export const teams: Team[] = [
  {
    id: "team-001",
    name: "SAP Team",
    description: "Functional and technical consultants delivering SAP SuccessFactors modules.",
    manager: "Aisha Rahman",
    members: ["Aisha Rahman", "Michael Tan", "Priya Nair"],
    createdDate: "2026-07-01",
    status: "Active",
    color: "#6366f1"
  },
  {
    id: "team-002",
    name: "Integration Guild",
    description: "Microsoft Graph, Outlook, Teams, and API automation specialists.",
    manager: "Aisha Rahman",
    members: ["Aisha Rahman", "Daniel Smith"],
    createdDate: "2026-06-12",
    status: "Active",
    color: "#14b8a6"
  }
];

export const tasks: Task[] = [
  {
    id: "TASK-0001",
    title: "Kickoff Meeting",
    description: "Confirm governance, project cadence, steering committee, and RAID approach.",
    projectId: "prj-001",
    entityId: "ent-001",
    module: "PMO",
    sprint: "Sprint 1",
    type: "Milestone",
    milestone: "Initiation",
    assignee: "Aisha Rahman",
    reporter: "Contoso PMO",
    createdBy: "System",
    startDate: "2026-07-01",
    dueDate: "2026-07-05",
    estimatedHours: 8,
    actualHours: 8,
    priority: "Critical",
    status: "Completed",
    source: "Project",
    tags: ["auto-created", "governance"],
    completion: 100,
    approvalRequired: true,
    recurring: false,
    teamTask: true,
    checklist: [
      { id: "chk-001", label: "Invite stakeholders", done: true },
      { id: "chk-002", label: "Publish minutes", done: true }
    ],
    dependencies: [],
    comments: 12,
    attachments: 4
  },
  {
    id: "TASK-0002",
    title: "Requirement Gathering",
    description: "Run workshops for HR core, payroll, finance, and country-specific controls.",
    projectId: "prj-001",
    entityId: "ent-001",
    module: "HR",
    sprint: "Sprint 1",
    type: "Implementation",
    milestone: "Discovery",
    assignee: "Priya Nair",
    reporter: "Michael Tan",
    createdBy: "Aisha Rahman",
    startDate: "2026-07-06",
    dueDate: "2026-07-17",
    estimatedHours: 64,
    actualHours: 42,
    priority: "High",
    status: "In Progress",
    source: "Manual",
    tags: ["workshop", "hr"],
    completion: 66,
    approvalRequired: true,
    recurring: false,
    teamTask: false,
    checklist: [
      { id: "chk-003", label: "Collect HR templates", done: true },
      { id: "chk-004", label: "Country sign-off", done: false }
    ],
    dependencies: ["TASK-0001"],
    comments: 8,
    attachments: 7
  },
  {
    id: "TASK-0003",
    title: "Review payroll statutory gap email",
    description: "Outlook suggested task from customer email mentioning an action item and deadline.",
    projectId: "prj-001",
    entityId: "ent-002",
    module: "Payroll",
    sprint: "Sprint 2",
    type: "Issue",
    milestone: "Design",
    assignee: "Michael Tan",
    reporter: "Outlook",
    createdBy: "AI Assistant",
    startDate: "2026-07-09",
    dueDate: "2026-07-10",
    estimatedHours: 6,
    actualHours: 1,
    priority: "Critical",
    status: "Blocked",
    source: "Email",
    tags: ["email", "client", "payroll"],
    completion: 20,
    approvalRequired: false,
    recurring: false,
    teamTask: true,
    checklist: [
      { id: "chk-005", label: "Extract new client and module line item", done: true },
      { id: "chk-006", label: "Confirm add or ignore", done: false }
    ],
    dependencies: ["TASK-0002"],
    comments: 5,
    attachments: 2
  },
  {
    id: "TASK-0004",
    title: "Tenant admin consent for Teams integration",
    description: "Teams message requested follow up by Friday for Graph API permissions.",
    projectId: "prj-002",
    entityId: "ent-003",
    module: "Integration",
    sprint: "Sprint 3",
    type: "Action Item",
    milestone: "Integration Setup",
    assignee: "Daniel Smith",
    reporter: "Microsoft Teams",
    createdBy: "AI Assistant",
    startDate: "2026-07-08",
    dueDate: "2026-07-10",
    estimatedHours: 5,
    actualHours: 3,
    priority: "High",
    status: "Waiting",
    source: "Microsoft Teams",
    tags: ["teams", "graph-api"],
    completion: 55,
    approvalRequired: false,
    recurring: false,
    teamTask: true,
    checklist: [
      { id: "chk-007", label: "Prepare consent URL", done: true },
      { id: "chk-008", label: "Customer admin approval", done: false }
    ],
    dependencies: [],
    comments: 9,
    attachments: 1
  }
];

export const activities: Activity[] = [
  {
    id: "act-001",
    actor: "AI Assistant",
    action: "suggested a task from Outlook email",
    target: "Review payroll statutory gap email",
    timestamp: "2026-07-09T09:30:00Z",
    source: "Email"
  },
  {
    id: "act-002",
    actor: "Michael Tan",
    action: "blocked",
    target: "Requirement Gathering",
    timestamp: "2026-07-09T08:20:00Z",
    source: "Manual"
  },
  {
    id: "act-003",
    actor: "System",
    action: "created implementation tasks for",
    target: "SAP SuccessFactors Global Rollout",
    timestamp: "2026-07-01T02:00:00Z",
    source: "System"
  }
];

export const notifications: Notification[] = [
  {
    id: "ntf-001",
    title: "Approval required",
    body: "Requirement Gathering needs Team Lead approval before design starts.",
    channel: "In-App",
    severity: "warning"
  },
  {
    id: "ntf-002",
    title: "Due tomorrow",
    body: "Two high priority tasks are due tomorrow.",
    channel: "Microsoft Teams",
    severity: "info"
  },
  {
    id: "ntf-003",
    title: "Task completed",
    body: "Kickoff Meeting was completed and archived in the project timeline.",
    channel: "Email",
    severity: "success"
  }
];

export const dashboardSettings: DashboardSettings = {
  enabledWidgets: [
    "Total Projects",
    "Active Projects",
    "Delayed Projects",
    "Completed Projects",
    "Total Tasks",
    "Pending Tasks",
    "Overdue Tasks",
    "Today's Tasks",
    "High Priority Tasks",
    "Team Performance",
    "Personal Performance"
  ],
  theme: "system",
  language: "English",
  workingHours: {
    start: "09:00",
    end: "18:00"
  }
};

export function calculateProjectProgress(projectId: string, sourceTasks = tasks) {
  const projectTasks = sourceTasks.filter((task) => task.projectId === projectId);
  if (projectTasks.length === 0) {
    return 0;
  }

  const complete = projectTasks.filter((task) => ["Completed", "Closed"].includes(task.status)).length;
  return Math.round((complete / projectTasks.length) * 100);
}

export function getDashboardMetrics() {
  const activeProjects = projects.filter((project) => project.status === "Active").length;
  const delayedProjects = projects.filter((project) => project.status === "Delayed").length;
  const completedProjects = projects.filter((project) => project.status === "Completed").length;
  const pendingTasks = tasks.filter((task) => !["Completed", "Closed", "Cancelled"].includes(task.status)).length;
  const overdueTasks = tasks.filter((task) => new Date(task.dueDate) < new Date("2026-07-09") && task.status !== "Completed").length;
  const todayTasks = tasks.filter((task) => task.startDate === "2026-07-09" || task.dueDate === "2026-07-09").length;
  const highPriorityTasks = tasks.filter((task) => ["Critical", "High"].includes(task.priority)).length;
  const teamPerformance = Math.round(employees.reduce((sum, employee) => sum + employee.utilization, 0) / employees.length);
  const personalPerformance = employees.find((employee) => employee.name === "Priya Nair")?.utilization ?? 0;

  return [
    { label: "Total Projects", value: projects.length, trend: "+12%", tone: "indigo" },
    { label: "Active Projects", value: activeProjects, trend: "+8%", tone: "emerald" },
    { label: "Delayed Projects", value: delayedProjects, trend: "-3%", tone: "rose" },
    { label: "Completed Projects", value: completedProjects, trend: "+4%", tone: "slate" },
    { label: "Total Tasks", value: tasks.length, trend: "+28%", tone: "cyan" },
    { label: "Pending Tasks", value: pendingTasks, trend: "+11%", tone: "amber" },
    { label: "Overdue Tasks", value: overdueTasks, trend: "-6%", tone: "red" },
    { label: "Today's Tasks", value: todayTasks, trend: "Now", tone: "violet" },
    { label: "High Priority Tasks", value: highPriorityTasks, trend: "+2", tone: "orange" },
    { label: "Team Performance", value: `${teamPerformance}%`, trend: "+5%", tone: "teal" },
    { label: "Personal Performance", value: `${personalPerformance}%`, trend: "+7%", tone: "blue" }
  ];
}

export function generateImplementationTasks(projectId: string, assignee = "Project Manager") {
  return implementationTaskTemplate.map((title, index): Task => ({
    id: `TASK-AUTO-${String(index + 1).padStart(4, "0")}`,
    title,
    description: `${title} generated from the default implementation template.`,
    projectId,
    module: "Implementation",
    sprint: `Sprint ${Math.max(1, Math.ceil((index + 1) / 2))}`,
    type: index === 0 || index > 5 ? "Milestone" : "Implementation",
    milestone: implementationTaskTemplate[Math.min(index, implementationTaskTemplate.length - 1)],
    assignee,
    reporter: "System",
    createdBy: "System",
    startDate: "2026-07-09",
    dueDate: "2026-07-16",
    estimatedHours: 8,
    actualHours: 0,
    priority: index < 2 ? "High" : "Medium",
    status: "New",
    source: "Project",
    tags: ["auto-created", "template"],
    completion: 0,
    approvalRequired: index === 0 || index === 6,
    recurring: false,
    teamTask: true,
    checklist: [],
    dependencies: index === 0 ? [] : [`TASK-AUTO-${String(index).padStart(4, "0")}`],
    comments: 0,
    attachments: 0
  }));
}

export function assertUniqueProject(projectName: string, projectCode: string) {
  const duplicate = projects.find(
    (project) =>
      project.name.toLowerCase() === projectName.toLowerCase() ||
      project.code.toLowerCase() === projectCode.toLowerCase()
  );

  if (duplicate) {
    throw new Error("A project with the same name or project code already exists.");
  }
}

export function assertUniqueTask(title: string, projectId: string) {
  const duplicate = tasks.find(
    (task) => task.projectId === projectId && task.title.toLowerCase() === title.toLowerCase()
  );

  if (duplicate) {
    throw new Error("A duplicate task already exists in this project.");
  }
}

export function suggestTaskFromMessage(source: TaskSource, content: string) {
  const actionKeywords = ["task", "issue", "action item", "follow up", "deadline", "please do", "can you", "need by"];
  const lowerContent = content.toLowerCase();
  const shouldSuggest = actionKeywords.some((keyword) => lowerContent.includes(keyword));
  const moduleMatch = content.match(/module\s*[:\-]\s*([a-z0-9 &]+)/i);
  const clientMatch = content.match(/client\s*[:\-]\s*([a-z0-9 &]+)/i);

  return {
    shouldSuggest,
    source,
    confidence: shouldSuggest ? 0.86 : 0.22,
    extractedLineItems: [
      clientMatch ? { label: "New client", value: clientMatch[1].trim(), action: "add-or-ignore" } : null,
      moduleMatch ? { label: "New module", value: moduleMatch[1].trim(), action: "add-or-ignore" } : null
    ].filter(Boolean),
    draftTask: shouldSuggest
      ? {
          title: content.split(".")[0].slice(0, 90),
          priority: lowerContent.includes("critical") || lowerContent.includes("urgent") ? "Critical" : "High",
          status: "New",
          source
        }
      : null
  };
}
