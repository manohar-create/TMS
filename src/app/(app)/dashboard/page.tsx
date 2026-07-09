"use client";

import * as React from "react";
import Link from "next/link";
import {
  FolderKanban, Activity, AlertTriangle, CheckCircle2, ListTodo,
  Clock, CalendarClock, Flame, TrendingUp, Users2, User, Loader2,
} from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  AreaChart, Area, CartesianGrid, Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { PriorityBadge } from "@/components/ui/tags";
import { useCurrentUser } from "@/components/providers";
import { api } from "@/lib/client";
import { relativeTime, formatDate, cn } from "@/lib/utils";

interface DashboardData {
  cards: Record<string, number>;
  projects: { id: string; name: string; progress: number; color: string; status: string }[];
  priorityDistribution: { name: string; value: number; key: string }[];
  statusDistribution: { name: string; value: number; key: string }[];
  countryProjects: { name: string; value: number }[];
  monthly: { month: string; completed: number; created: number }[];
  recentActivities: { id: string; summary: string; action: string; createdAt: string; user?: { name: string; profilePicture?: string | null } }[];
  upcomingTasks: { id: string; code: string; title: string; dueDate: string; priority: string; project?: { name: string; color: string } | null }[];
}

const PIE_COLORS = ["#ef4444", "#f97316", "#3b82f6", "#94a3b8", "#8b5cf6", "#10b981"];

const ALL_WIDGETS = [
  "stats", "projectProgress", "priority", "monthly", "status", "country", "activities", "deadlines",
] as const;

function useClock() {
  const [now, setNow] = React.useState<Date | null>(null);
  React.useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: number; icon: React.ComponentType<{ className?: string }>; tone: string }) {
  return (
    <Card className="transition hover:shadow-md">
      <CardContent className="flex items-center gap-4 p-5">
        <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg", tone)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--muted-foreground)]">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const user = useCurrentUser();
  const now = useClock();
  const [data, setData] = React.useState<DashboardData | null>(null);
  const [widgets, setWidgets] = React.useState<Record<string, boolean>>({});
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      try {
        const [d, s] = await Promise.all([
          api.get<DashboardData>("/api/dashboard"),
          api.get<{ widgets?: Record<string, boolean> }>("/api/settings"),
        ]);
        setData(d);
        setWidgets(s.widgets ?? {});
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const show = (w: (typeof ALL_WIDGETS)[number]) => widgets[w] !== false;

  const greeting = React.useMemo(() => {
    const h = now?.getHours() ?? 9;
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  }, [now]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" />
      </div>
    );
  }
  if (!data) return null;
  const c = data.cards;

  const cards = [
    { key: "totalProjects", label: "Total Projects", value: c.totalProjects, icon: FolderKanban, tone: "bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300" },
    { key: "activeProjects", label: "Active Projects", value: c.activeProjects, icon: Activity, tone: "bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-300" },
    { key: "delayedProjects", label: "Delayed Projects", value: c.delayedProjects, icon: AlertTriangle, tone: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300" },
    { key: "completedProjects", label: "Completed Projects", value: c.completedProjects, icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
    { key: "totalTasks", label: "Total Tasks", value: c.totalTasks, icon: ListTodo, tone: "bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300" },
    { key: "pendingTasks", label: "Pending Tasks", value: c.pendingTasks, icon: Clock, tone: "bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300" },
    { key: "overdueTasks", label: "Overdue Tasks", value: c.overdueTasks, icon: CalendarClock, tone: "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300" },
    { key: "todayTasks", label: "Today's Tasks", value: c.todayTasks, icon: CalendarClock, tone: "bg-teal-100 text-teal-600 dark:bg-teal-950 dark:text-teal-300" },
    { key: "highPriorityTasks", label: "High Priority", value: c.highPriorityTasks, icon: Flame, tone: "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-300" },
    { key: "teamPerformance", label: "Team Performance %", value: c.teamPerformance, icon: Users2, tone: "bg-cyan-100 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-300" },
    { key: "personalPerformance", label: "Personal Performance %", value: c.personalPerformance, icon: User, tone: "bg-fuchsia-100 text-fuchsia-600 dark:bg-fuchsia-950 dark:text-fuchsia-300" },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {greeting}, {user.name.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-white/80">
            Here&apos;s what&apos;s happening across your projects today.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-3xl font-bold tabular-nums">
            {now?.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) ?? "--:--"}
          </p>
          <p className="text-white/80">
            {now?.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) ?? ""}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      {show("stats") && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {cards.map(({ key, ...card }) => (
            <StatCard key={key} {...card} />
          ))}
        </div>
      )}

      {/* Charts row 1 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {show("projectProgress") && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Project Progress</CardTitle></CardHeader>
            <CardContent>
              {data.projects.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">No projects yet</p>
              ) : (
                <div className="space-y-4">
                  {data.projects.map((p) => (
                    <div key={p.id}>
                      <div className="mb-1 flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                          {p.name}
                        </span>
                        <span className="text-[var(--muted-foreground)]">{p.progress}%</span>
                      </div>
                      <Progress value={p.progress} barClassName="" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {show("priority") && (
          <Card>
            <CardHeader><CardTitle>Priority Distribution</CardTitle></CardHeader>
            <CardContent>
              {data.priorityDistribution.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={data.priorityDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={2}>
                      {data.priorityDistribution.map((entry, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Charts row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {show("monthly") && (
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Monthly Performance</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data.monthly}>
                  <defs>
                    <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="cd" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="created" name="Created" stroke="#6366f1" fill="url(#cg)" />
                  <Area type="monotone" dataKey="completed" name="Completed" stroke="#10b981" fill="url(#cd)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {show("status") && (
          <Card>
            <CardHeader><CardTitle>Task Completion</CardTitle></CardHeader>
            <CardContent>
              {data.statusDistribution.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={data.statusDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                      {data.statusDistribution.map((entry, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Country + Activities + Deadlines */}
      <div className="grid gap-6 lg:grid-cols-3">
        {show("country") && (
          <Card>
            <CardHeader><CardTitle>Country-wise Projects</CardTitle></CardHeader>
            <CardContent>
              {data.countryProjects.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={data.countryProjects} layout="vertical" margin={{ left: 20 }}>
                    <XAxis type="number" fontSize={12} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" fontSize={12} width={80} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        )}

        {show("activities") && (
          <Card>
            <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {data.recentActivities.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--muted-foreground)]">No recent activity</p>
              ) : (
                data.recentActivities.map((a) => (
                  <div key={a.id} className="flex items-start gap-3">
                    <Avatar name={a.user?.name} src={a.user?.profilePicture} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{a.summary}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {a.user?.name ?? "System"} · {relativeTime(a.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {show("deadlines") && (
          <Card>
            <CardHeader><CardTitle>Upcoming Deadlines</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {data.upcomingTasks.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--muted-foreground)]">Nothing due soon</p>
              ) : (
                data.upcomingTasks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/tasks/${t.id}`}
                    className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 transition hover:bg-[var(--muted)]"
                  >
                    <span className="h-8 w-1 rounded-full" style={{ background: t.project?.color ?? "#6366f1" }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {t.code} · Due {formatDate(t.dueDate)}
                      </p>
                    </div>
                    <PriorityBadge priority={t.priority} />
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
