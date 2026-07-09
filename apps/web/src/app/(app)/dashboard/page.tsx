'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  AlertOctagon,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  Gauge,
  ListTodo,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate, formatDateTime } from '@/lib/utils';
import { StatCard } from '@/components/dashboard/stat-card';
import {
  CountryWiseChart,
  EmployeeProductivityChart,
  MonthlyPerformanceChart,
  PriorityDistributionChart,
  ProjectProgressChart,
  TaskCompletionChart,
} from '@/components/dashboard/charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { Skeleton } from '@/components/ui/skeleton';

function useGreeting() {
  return useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);
}

export default function DashboardPage() {
  const { user } = useAuth();
  const greeting = useGreeting();

  const { data: settings } = useQuery({
    queryKey: ['org-settings'],
    queryFn: async () => (await api.get('/settings/organization')).data,
  });

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: async () => (await api.get('/dashboard/summary')).data,
  });

  const { data: charts, isLoading: loadingCharts } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: async () => (await api.get('/dashboard/charts')).data,
  });

  const { data: activity } = useQuery({
    queryKey: ['dashboard-activity'],
    queryFn: async () => (await api.get('/dashboard/recent-activity')).data,
  });

  const { data: deadlines } = useQuery({
    queryKey: ['dashboard-deadlines'],
    queryFn: async () => (await api.get('/dashboard/upcoming-deadlines')).data,
  });

  const widgets = settings?.settings?.widgets ?? {};
  const isWidgetEnabled = (key: string) => widgets[key] !== false;
  const cards = summary?.cards ?? {};

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} ·{' '}
            {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
          </p>
        </div>
        <Link href="/settings" className="text-xs text-muted-foreground hover:text-primary hover:underline">
          Customize dashboard widgets →
        </Link>
      </div>

      {loadingSummary ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {isWidgetEnabled('totalProjects') && (
            <StatCard label="Total Projects" value={cards.totalProjects ?? 0} icon={FolderKanban} />
          )}
          {isWidgetEnabled('activeProjects') && (
            <StatCard
              label="Active Projects"
              value={cards.activeProjects ?? 0}
              icon={TrendingUp}
              accent="text-success bg-success/10"
            />
          )}
          {isWidgetEnabled('delayedProjects') && (
            <StatCard
              label="Delayed Projects"
              value={cards.delayedProjects ?? 0}
              icon={AlertOctagon}
              accent="text-destructive bg-destructive/10"
            />
          )}
          {isWidgetEnabled('completedProjects') && (
            <StatCard
              label="Completed Projects"
              value={cards.completedProjects ?? 0}
              icon={CheckCircle2}
              accent="text-emerald-600 bg-emerald-500/10"
            />
          )}
          {isWidgetEnabled('totalTasks') && <StatCard label="Total Tasks" value={cards.totalTasks ?? 0} icon={ListTodo} />}
          {isWidgetEnabled('pendingTasks') && (
            <StatCard
              label="Pending Tasks"
              value={cards.pendingTasks ?? 0}
              icon={Clock}
              accent="text-amber-600 bg-amber-500/10"
            />
          )}
          {isWidgetEnabled('overdueTasks') && (
            <StatCard
              label="Overdue Tasks"
              value={cards.overdueTasks ?? 0}
              icon={AlertOctagon}
              accent="text-destructive bg-destructive/10"
            />
          )}
          {isWidgetEnabled('todaysTasks') && (
            <StatCard
              label="Today's Tasks"
              value={cards.todaysTasks ?? 0}
              icon={CalendarClock}
              accent="text-sky-600 bg-sky-500/10"
            />
          )}
          {isWidgetEnabled('highPriorityTasks') && (
            <StatCard
              label="High Priority Tasks"
              value={cards.highPriorityTasks ?? 0}
              icon={Gauge}
              accent="text-orange-600 bg-orange-500/10"
            />
          )}
          {isWidgetEnabled('personalPerformance') && (
            <StatCard
              label="Completed Tasks"
              value={cards.completedTasks ?? 0}
              icon={CheckCircle2}
              accent="text-primary bg-primary/10"
            />
          )}
        </div>
      )}

      {!loadingCharts && charts && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ProjectProgressChart data={charts.projectProgress ?? []} />
          <TaskCompletionChart data={charts.taskCompletion ?? []} />
          <PriorityDistributionChart data={charts.priorityDistribution ?? []} />
          <MonthlyPerformanceChart data={charts.monthlyPerformance ?? []} />
          <EmployeeProductivityChart data={charts.employeeProductivity ?? []} />
          <CountryWiseChart data={charts.countryWiseProjects ?? []} />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="max-h-80 space-y-3 overflow-y-auto scrollbar-thin pt-0">
            {!activity || activity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity yet.</p>
            ) : (
              activity.map((a: any) => (
                <div key={a.id} className="flex items-start justify-between gap-3 border-b border-border/60 pb-2 text-sm last:border-none">
                  <div>
                    <p>
                      <span className="font-medium">{a.user?.name ?? 'System'}</span>{' '}
                      <span className="text-muted-foreground">{describeAction(a.action)}</span>{' '}
                      <Link href={`/tasks/${a.task?.id}`} className="font-medium text-primary hover:underline">
                        {a.task?.title}
                      </Link>
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(a.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent className="max-h-80 space-y-3 overflow-y-auto scrollbar-thin pt-0">
            {!deadlines || deadlines.length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming deadlines.</p>
            ) : (
              deadlines.map((t: any) => (
                <Link
                  key={t.id}
                  href={`/tasks/${t.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-2.5 text-sm hover:border-primary/50 hover:bg-accent/40"
                >
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.taskNumber} {t.project?.name ? `· ${t.project.name}` : ''} · Due {formatDate(t.dueDate)}
                    </p>
                  </div>
                  <PriorityBadge priority={t.priority} />
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function describeAction(action: string) {
  switch (action) {
    case 'created':
      return 'created task';
    case 'status_changed':
      return 'updated status of';
    case 'assignee_changed':
      return 'reassigned';
    case 'comment_added':
      return 'commented on';
    case 'approved':
      return 'approved';
    case 'rejected':
      return 'rejected';
    default:
      return action;
  }
}
