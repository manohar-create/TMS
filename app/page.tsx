import {
  Activity,
  Bell,
  Bot,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Filter,
  Flag,
  GanttChartSquare,
  Globe2,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Workflow
} from "lucide-react";
import {
  activities,
  dashboardSettings,
  employees,
  getDashboardMetrics,
  implementationTaskTemplate,
  notifications,
  projects,
  tasks,
  teams
} from "@/lib/data";
import { permissionsByRole } from "@/lib/security";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Projects", icon: Building2 },
  { label: "Entities", icon: Globe2 },
  { label: "Tasks", icon: CheckCircle2 },
  { label: "Teams", icon: Users },
  { label: "Calendar", icon: CalendarDays },
  { label: "Reports", icon: FileText },
  { label: "Settings", icon: Settings }
];

const statuses = ["New", "In Progress", "Waiting", "Blocked", "Completed"];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 18) {
    return "Good afternoon";
  }
  return "Good evening";
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(amount);
}

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: string }) {
  const tones: Record<string, string> = {
    indigo: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    rose: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
    amber: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    red: "bg-red-500/10 text-red-600 dark:text-red-300",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-300",
    teal: "bg-teal-500/10 text-teal-600 dark:text-teal-300",
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
    violet: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    slate: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
    cyan: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-300"
  };

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone] ?? tones.slate}`}>
      {children}
    </span>
  );
}

function SectionHeader({
  eyebrow,
  title,
  action
}: {
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-indigo-500">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export default function Home() {
  const metrics = getDashboardMetrics().filter((metric) => dashboardSettings.enabledWidgets.includes(metric.label));
  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date());

  return (
    <main className="min-h-screen px-4 py-5 text-slate-950 dark:text-slate-50 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1500px] gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="glass sticky top-5 hidden h-[calc(100vh-40px)] rounded-[2rem] p-5 lg:block">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
              <Workflow className="h-6 w-6" />
            </div>
            <div>
              <p className="font-black tracking-tight">CentralTask</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise SaaS</p>
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <a
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    index === 0
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                      : "text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/5"
                  }`}
                  href={`#${item.label.toLowerCase()}`}
                  key={item.label}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="mt-8 rounded-3xl bg-slate-950 p-5 text-white dark:bg-white dark:text-slate-950">
            <Sparkles className="h-5 w-5 text-amber-300" />
            <h3 className="mt-3 font-bold">AI task intake</h3>
            <p className="mt-2 text-sm text-slate-300 dark:text-slate-600">
              Outlook and Teams messages are screened for action items, deadlines, clients, and modules.
            </p>
            <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-950 dark:bg-slate-950 dark:text-white">
              Configure <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </aside>

        <div className="space-y-5">
          <header className="glass rounded-[2rem] p-4 sm:p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{today}</p>
                <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">
                  {greeting()}, Aisha.
                </h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  Every project, entity, task, employee, file, email, Teams message, and approval is connected in one source of truth.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-[260px] items-center gap-3 rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-950/50">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    aria-label="Global search"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                    placeholder="Search project, task, employee, entity, country..."
                  />
                </div>
                <button className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm font-bold dark:border-slate-700 dark:bg-slate-950/50">
                  <Filter className="h-4 w-4" /> Filter
                </button>
                <button className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25">
                  <Plus className="h-4 w-4" /> Create Project
                </button>
              </div>
            </div>
          </header>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6" id="dashboard">
            {metrics.map((metric) => (
              <article className="glass rounded-3xl p-4" key={metric.label}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{metric.label}</p>
                  <Badge tone={metric.tone}>{metric.trend}</Badge>
                </div>
                <p className="mt-4 text-3xl font-black tracking-tight">{metric.value}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="Analytics" title="Project progress and monthly performance" />
              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-5">
                  {projects.map((project) => (
                    <div key={project.id}>
                      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                        <span className="font-bold">{project.name}</span>
                        <span className="text-slate-500">{project.progress}%</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div className="progress-bar h-full rounded-full" style={{ width: `${project.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-5 items-end gap-3 rounded-3xl bg-slate-950 p-5 text-white dark:bg-white dark:text-slate-950">
                  {[48, 62, 58, 75, 86].map((height, index) => (
                    <div className="flex h-56 flex-col justify-end gap-2" key={height}>
                      <div
                        className="rounded-t-2xl bg-gradient-to-t from-indigo-500 to-cyan-400"
                        style={{ height: `${height}%` }}
                      />
                      <p className="text-center text-xs font-bold text-slate-300 dark:text-slate-600">
                        {["Mar", "Apr", "May", "Jun", "Jul"][index]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="Notifications" title="Recent alerts" />
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div className="rounded-3xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-950/40" key={notification.id}>
                    <div className="flex items-start gap-3">
                      <Bell className="mt-1 h-4 w-4 text-indigo-500" />
                      <div>
                        <p className="font-bold">{notification.title}</p>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{notification.body}</p>
                        <Badge tone={notification.severity === "warning" ? "amber" : notification.severity === "success" ? "emerald" : "blue"}>
                          {notification.channel}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="glass rounded-[2rem] p-5" id="projects">
            <SectionHeader
              eyebrow="Module 1"
              title="Projects, permissions, employees, and entities"
              action={
                <button className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
                  <Plus className="h-4 w-4" /> New project
                </button>
              }
            />
            <div className="grid gap-4 xl:grid-cols-2">
              {projects.map((project) => (
                <article className="rounded-[1.75rem] border border-slate-200 bg-white/65 p-5 dark:border-slate-800 dark:bg-slate-950/40" key={project.id}>
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="h-4 w-4 rounded-full" style={{ backgroundColor: project.color }} />
                        <h3 className="text-xl font-black tracking-tight">{project.name}</h3>
                      </div>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {project.code} / {project.customerName} / {project.location.country}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={project.status === "Delayed" ? "red" : "emerald"}>{project.status}</Badge>
                      <Badge tone={project.priority === "Critical" ? "rose" : "orange"}>{project.priority}</Badge>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">{project.description}</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-900">
                      <p className="text-xs text-slate-500">Budget</p>
                      <p className="font-black">{formatCurrency(project.budget, project.currency)}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-900">
                      <p className="text-xs text-slate-500">Manager</p>
                      <p className="font-black">{project.manager}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-900">
                      <p className="text-xs text-slate-500">Progress</p>
                      <p className="font-black">{project.progress}%</p>
                    </div>
                  </div>
                  <div className="mt-5">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Modules included</p>
                    <div className="flex flex-wrap gap-2">
                      {project.modulesIncluded.map((module) => (
                        <Badge key={module} tone="indigo">
                          {module}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    {project.entities.map((entity) => (
                      <div className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800" id="entities" key={entity.id}>
                        <p className="font-bold">{entity.name}</p>
                        <p className="text-xs text-slate-500">
                          {entity.code} / {entity.currency} / {entity.timezone}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">{entity.notes}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="glass rounded-[2rem] p-5" id="tasks">
            <SectionHeader
              eyebrow="Module 3"
              title="Tasks, Kanban, source intelligence, and details"
              action={
                <div className="flex flex-wrap gap-2">
                  {["Create Task", "Task Details", "My Tasks", "Completed", "Overdue", "Archived"].map((item) => (
                    <Badge key={item} tone="slate">
                      {item}
                    </Badge>
                  ))}
                </div>
              }
            />
            <div className="grid gap-4 xl:grid-cols-5">
              {statuses.map((status) => (
                <div className="rounded-[1.5rem] bg-slate-100/80 p-3 dark:bg-slate-950/50" key={status}>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-black">{status}</p>
                    <Badge>{tasks.filter((task) => task.status === status).length}</Badge>
                  </div>
                  <div className="space-y-3">
                    {tasks
                      .filter((task) => task.status === status)
                      .map((task) => (
                        <details
                          className="kanban-card rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                          key={task.id}
                        >
                          <summary className="cursor-pointer list-none">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-xs font-bold text-slate-500">{task.id}</p>
                                <h3 className="mt-1 font-black">{task.title}</h3>
                              </div>
                              <Badge tone={task.priority === "Critical" ? "rose" : task.priority === "High" ? "orange" : "blue"}>
                                {task.priority}
                              </Badge>
                            </div>
                            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{task.description}</p>
                          </summary>
                          <div className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Assignee</span>
                              <strong>{task.assignee}</strong>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Source</span>
                              <strong>{task.source}</strong>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-slate-500">Due</span>
                              <strong>{task.dueDate}</strong>
                            </div>
                            <div>
                              <div className="mb-1 flex justify-between text-xs">
                                <span>Completion</span>
                                <span>{task.completion}%</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                <div className="progress-bar h-full rounded-full" style={{ width: `${task.completion}%` }} />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                              <span className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">{task.comments} comments</span>
                              <span className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">{task.attachments} files</span>
                              <span className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">{task.actualHours}h logged</span>
                            </div>
                          </div>
                        </details>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
            <article className="glass rounded-[2rem] p-5" id="teams">
              <SectionHeader eyebrow="Collaboration" title="Team and individual task visibility" />
              <div className="space-y-4">
                {teams.map((team) => (
                  <div className="rounded-3xl border border-slate-200 bg-white/60 p-4 dark:border-slate-800 dark:bg-slate-950/40" key={team.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: team.color }} />
                          <h3 className="font-black">{team.name}</h3>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">{team.description}</p>
                      </div>
                      <Badge tone="emerald">{team.status}</Badge>
                    </div>
                    <div className="mt-4 flex -space-x-2">
                      {team.members.map((member) => (
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-black text-white dark:border-slate-950"
                          key={member}
                          title={member}
                        >
                          {member
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="Integrations" title="Outlook, Teams, templates, Excel, and automation intake" />
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    icon: Mail,
                    title: "Microsoft Outlook",
                    body: "Suggest tasks from emails containing task, issue, action item, follow up, or deadline. Capture sender, recipients, body, date, and attachments."
                  },
                  {
                    icon: MessageSquare,
                    title: "Microsoft Teams",
                    body: "Detect phrases like please do, can you, action, need by Friday, follow up, or deadline and link tasks back to conversations."
                  },
                  {
                    icon: Bot,
                    title: "AI line items",
                    body: "When an email introduces a new client or module, show add-or-ignore line items before task creation."
                  },
                  {
                    icon: Workflow,
                    title: "Project templates",
                    body: `New projects create ${implementationTaskTemplate.length} predefined implementation tasks automatically.`
                  }
                ].map((integration) => {
                  const Icon = integration.icon;
                  return (
                    <div className="rounded-3xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40" key={integration.title}>
                      <Icon className="h-6 w-6 text-indigo-500" />
                      <h3 className="mt-4 font-black">{integration.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{integration.body}</p>
                    </div>
                  );
                })}
              </div>
            </article>
          </section>

          <section className="grid gap-5 xl:grid-cols-3">
            <article className="glass rounded-[2rem] p-5" id="calendar">
              <SectionHeader eyebrow="Calendar" title="Upcoming deadlines" />
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div className="flex items-center gap-3 rounded-2xl bg-white/60 p-3 dark:bg-slate-950/40" key={task.id}>
                    <CalendarDays className="h-5 w-5 text-indigo-500" />
                    <div>
                      <p className="font-bold">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {task.startDate} to {task.dueDate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="glass rounded-[2rem] p-5" id="reports">
              <SectionHeader eyebrow="Reports" title="Executive views" />
              <div className="grid gap-3">
                {[
                  "Project Report",
                  "Employee Performance",
                  "Task Completion",
                  "Delayed Tasks",
                  "Project Timeline",
                  "Resource Utilization",
                  "Country-wise Report",
                  "Department Report"
                ].map((report) => (
                  <button className="flex items-center justify-between rounded-2xl bg-white/60 px-4 py-3 text-left font-bold dark:bg-slate-950/40" key={report}>
                    {report}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </article>

            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="Activity" title="Audit-ready timeline" />
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div className="flex gap-3" key={activity.id}>
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm">
                        <strong>{activity.actor}</strong> {activity.action} <strong>{activity.target}</strong>
                      </p>
                      <p className="text-xs text-slate-500">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="glass rounded-[2rem] p-5" id="settings">
            <SectionHeader eyebrow="Administration" title="Settings, RBAC, security, and platform controls" />
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-3xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40">
                <ShieldCheck className="h-6 w-6 text-emerald-500" />
                <h3 className="mt-4 font-black">Roles and permissions</h3>
                <div className="mt-4 space-y-3">
                  {Object.entries(permissionsByRole).map(([role, permissions]) => (
                    <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-900" key={role}>
                      <p className="font-bold">{role}</p>
                      <p className="text-xs text-slate-500">{permissions.length} permissions configured</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40">
                <Moon className="h-6 w-6 text-violet-500" />
                <h3 className="mt-4 font-black">Preferences</h3>
                <div className="mt-4 grid gap-3 text-sm">
                  <p>Theme: {dashboardSettings.theme}</p>
                  <p>Language: {dashboardSettings.language}</p>
                  <p>
                    Working hours: {dashboardSettings.workingHours.start} - {dashboardSettings.workingHours.end}
                  </p>
                  <p>Widgets enabled: {dashboardSettings.enabledWidgets.length}</p>
                </div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white/60 p-5 dark:border-slate-800 dark:bg-slate-950/40">
                <Flag className="h-6 w-6 text-rose-500" />
                <h3 className="mt-4 font-black">Security and compliance</h3>
                <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <li>JWT sessions with Microsoft Azure AD OAuth</li>
                  <li>Two factor authentication and API keys</li>
                  <li>Azure Blob Storage with versioned file history</li>
                  <li>Audit logs for old and new values, IP address, and actor</li>
                  <li>Automatic backup and encrypted sensitive data</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="People" title="Employee invitation and visibility" />
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full min-w-[760px] border-separate border-spacing-y-3 text-left">
                  <thead className="text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3">Employee</th>
                      <th className="px-3">Department</th>
                      <th className="px-3">Role</th>
                      <th className="px-3">Country</th>
                      <th className="px-3">Status</th>
                      <th className="px-3">Utilization</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr className="rounded-2xl bg-white/60 dark:bg-slate-950/40" key={employee.id}>
                        <td className="rounded-l-2xl px-3 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-xs font-black text-white">
                              {employee.avatar}
                            </span>
                            <div>
                              <p className="font-bold">{employee.name}</p>
                              <p className="text-xs text-slate-500">{employee.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">{employee.department}</td>
                        <td className="px-3 py-3">{employee.role}</td>
                        <td className="px-3 py-3">{employee.country}</td>
                        <td className="px-3 py-3">
                          <Badge tone={employee.status === "Active" ? "emerald" : "amber"}>{employee.status}</Badge>
                        </td>
                        <td className="rounded-r-2xl px-3 py-3">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div className="progress-bar h-full rounded-full" style={{ width: `${employee.utilization}%` }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="glass rounded-[2rem] p-5">
              <SectionHeader eyebrow="Timeline" title="Gantt and milestone overview" />
              <div className="space-y-4">
                {projects.map((project) => (
                  <div className="rounded-3xl bg-white/60 p-4 dark:bg-slate-950/40" key={project.id}>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <GanttChartSquare className="h-5 w-5 text-indigo-500" />
                        <p className="font-black">{project.code}</p>
                      </div>
                      <Badge tone={project.status === "Delayed" ? "red" : "emerald"}>{project.status}</Badge>
                    </div>
                    <div className="grid grid-cols-[80px_1fr_80px] items-center gap-3 text-xs text-slate-500">
                      <span>{project.startDate}</span>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div className="progress-bar h-full rounded-full" style={{ width: `${project.progress}%` }} />
                      </div>
                      <span className="text-right">{project.endDate}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-3xl bg-indigo-600 p-5 text-white">
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5" />
                  <p className="font-black">Automatic task creation workflow</p>
                </div>
                <p className="mt-2 text-sm text-indigo-100">
                  Create Project {"->"} Generate predefined implementation tasks {"->"} Assign owner {"->"} Notify team {"->"} Track approval history.
                </p>
              </div>
            </article>
          </section>
        </div>
      </div>
    </main>
  );
}
