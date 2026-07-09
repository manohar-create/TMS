'use client';

import {
  AlertTriangle, CalendarClock, CheckCircle2, ClipboardList, Clock, FolderKanban,
  Flame, ListChecks, Settings2, Target, TrendingUp, Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { DEFAULT_WIDGETS, PRIORITY_COLORS, WIDGET_LABELS, type WidgetKey } from '@/lib/constants';
import { formatDate, relativeTime } from '@/lib/utils';

const PIE_COLORS = ['#ef4444', '#f97316', '#eab308', '#94a3b8'];
const STATUS_PIE_COLORS: Record<string, string> = {
  NEW: '#94a3b8', OPEN: '#38bdf8', ASSIGNED: '#3b82f6', IN_PROGRESS: '#6366f1',
  WAITING: '#f59e0b', BLOCKED: '#ef4444', COMPLETED: '#10b981', CLOSED: '#14b8a6',
  REJECTED: '#f43f5e', CANCELLED: '#71717a',
};

export default function DashboardPage() {
  const { user, refresh } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [activity, setActivity] = useState<any>(null);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [widgets, setWidgets] = useState<Record<string, boolean>>({ ...DEFAULT_WIDGETS });

  useEffect(() => {
    if (user?.dashboardWidgets) setWidgets({ ...DEFAULT_WIDGETS, ...user.dashboardWidgets });
  }, [user]);

  useEffect(() => {
    api('/dashboard/summary').then(setSummary).catch(() => {});
    api('/dashboard/charts').then(setCharts).catch(() => {});
    api('/dashboard/activity').then(setActivity).catch(() => {});
  }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const cards = summary?.cards;

  const saveWidgets = async (next: Record<string, boolean>) => {
    setWidgets(next);
    try {
      await api('/users/me/preferences', { method: 'PATCH', json: { dashboardWidgets: next } });
      refresh();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const statCards = useMemo(() => cards ? [
    { key: 'totalProjects', label: 'Total Projects', value: cards.totalProjects, icon: FolderKanban, tint: 'text-indigo-500 bg-indigo-500/10', href: '/projects' },
    { key: 'activeProjects', label: 'Active Projects', value: cards.activeProjects, icon: TrendingUp, tint: 'text-emerald-500 bg-emerald-500/10', href: '/projects?status=ACTIVE' },
    { key: 'delayedProjects', label: 'Delayed Projects', value: cards.delayedProjects, icon: AlertTriangle, tint: 'text-red-500 bg-red-500/10', href: '/projects?status=DELAYED' },
    { key: 'completedProjects', label: 'Completed Projects', value: cards.completedProjects, icon: CheckCircle2, tint: 'text-teal-500 bg-teal-500/10', href: '/projects?status=COMPLETED' },
    { key: 'totalTasks', label: 'Total Tasks', value: cards.totalTasks, icon: ClipboardList, tint: 'text-sky-500 bg-sky-500/10', href: '/tasks' },
    { key: 'pendingTasks', label: 'Pending Tasks', value: cards.pendingTasks, icon: Clock, tint: 'text-amber-500 bg-amber-500/10', href: '/tasks' },
    { key: 'overdueTasks', label: 'Overdue Tasks', value: cards.overdueTasks, icon: AlertTriangle, tint: 'text-red-500 bg-red-500/10', href: '/tasks?view=overdue' },
    { key: 'todayTasks', label: "Today's Tasks", value: cards.todayTasks, icon: CalendarClock, tint: 'text-violet-500 bg-violet-500/10', href: '/my-tasks' },
    { key: 'highPriorityTasks', label: 'High Priority', value: cards.highPriorityTasks, icon: Flame, tint: 'text-orange-500 bg-orange-500/10', href: '/tasks?priority=HIGH' },
    { key: 'teamPerformance', label: 'Team Performance', value: `${cards.teamPerformance}%`, icon: Users, tint: 'text-blue-500 bg-blue-500/10', href: '/reports' },
    { key: 'personalPerformance', label: 'Personal Performance', value: `${cards.personalPerformance}%`, icon: Target, tint: 'text-fuchsia-500 bg-fuchsia-500/10', href: '/my-tasks' },
  ].filter((c) => widgets[c.key] !== false) : [], [cards, widgets]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            {now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} ·{' '}
            {now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setWidgetsOpen(true)}>
          <Settings2 /> Customize widgets
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {statCards.map((c) => (
          <Link key={c.key} href={c.href}>
            <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${c.tint}`}>
                  <c.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xl font-bold leading-tight">{c.value ?? '—'}</span>
                  <span className="block truncate text-xs text-muted-foreground">{c.label}</span>
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Charts */}
      {widgets.charts !== false && charts && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-sm">Project Progress</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {charts.projectProgress.length === 0 && <EmptyNote />}
              {charts.projectProgress.map((p: any) => (
                <div key={p.name}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="truncate font-medium">{p.name}</span>
                    <span className="text-muted-foreground">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} color={p.color} />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Monthly Performance</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.monthlyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis dataKey="month" fontSize={12} stroke="currentColor" />
                  <YAxis fontSize={12} stroke="currentColor" allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="created" stroke="#6366f1" strokeWidth={2} name="Created" />
                  <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name="Completed" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Priority Distribution</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.priorityDistribution} dataKey="count" nameKey="priority"
                    innerRadius={55} outerRadius={85} paddingAngle={3}
                  >
                    {charts.priorityDistribution.map((entry: any, i: number) => (
                      <Cell key={entry.priority} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Task Completion by Status</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={charts.taskCompletion} dataKey="count" nameKey="status" outerRadius={85}>
                    {charts.taskCompletion.map((entry: any) => (
                      <Cell key={entry.status} fill={STATUS_PIE_COLORS[entry.status] ?? '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Employee Productivity (completed tasks)</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.employeeProductivity} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis type="number" fontSize={12} stroke="currentColor" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={100} fontSize={12} stroke="currentColor" />
                  <Tooltip />
                  <Bar dataKey="completed" fill="#6366f1" radius={[0, 4, 4, 0]} name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Country-wise Projects</CardTitle></CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.countryProjects}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                  <XAxis dataKey="country" fontSize={12} stroke="currentColor" />
                  <YAxis fontSize={12} stroke="currentColor" allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Projects" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activities + deadlines */}
      <div className="grid gap-4 lg:grid-cols-2">
        {widgets.recentActivities !== false && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Recent Activities</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {activity?.activities?.length === 0 && <EmptyNote />}
              {activity?.activities?.map((a: any) => (
                <div key={a.id} className="flex items-start gap-3 text-sm">
                  <Avatar name={a.user?.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug">
                      <span className="font-medium">{a.user?.name ?? 'System'}</span>{' '}
                      <span className="text-muted-foreground">{a.action.toLowerCase()}d</span>{' '}
                      <span className="text-muted-foreground">{a.entityType.toLowerCase()}</span>{' '}
                      <span className="font-medium">{a.entityName ?? ''}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{relativeTime(a.createdAt)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {widgets.upcomingDeadlines !== false && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Upcoming Deadlines</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {activity?.upcomingDeadlines?.length === 0 && <EmptyNote />}
              {activity?.upcomingDeadlines?.map((t: any) => (
                <Link key={t.id} href={`/tasks/${t.id}`}
                  className="flex items-center gap-3 rounded-lg border p-2.5 transition-colors hover:bg-accent/50">
                  <ListChecks className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{t.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {t.project?.name ?? 'No project'} · {t.assignee?.name ?? 'Unassigned'}
                    </span>
                  </span>
                  <Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge>
                  <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                    {formatDate(t.dueDate)}
                  </span>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Widget settings dialog */}
      <Dialog open={widgetsOpen} onOpenChange={setWidgetsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dashboard widgets</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {(Object.keys(DEFAULT_WIDGETS) as WidgetKey[]).map((key) => (
              <label key={key} className="flex items-center justify-between gap-2 text-sm">
                {WIDGET_LABELS[key]}
                <Switch
                  checked={widgets[key] !== false}
                  onCheckedChange={(checked) => saveWidgets({ ...widgets, [key]: checked })}
                />
              </label>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyNote() {
  return <p className="text-sm text-muted-foreground">Nothing here yet.</p>;
}
