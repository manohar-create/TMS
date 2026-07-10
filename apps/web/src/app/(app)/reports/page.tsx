'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  CountryWiseChart,
  EmployeeProductivityChart,
  MonthlyPerformanceChart,
  PriorityDistributionChart,
  ProjectProgressChart,
  TaskCompletionChart,
} from '@/components/dashboard/charts';
import { formatDate } from '@/lib/utils';
import type { Project, Task } from '@/lib/types';

export default function ReportsPage() {
  const { data: charts } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: async () => (await api.get('/dashboard/charts')).data,
  });

  const { data: projects } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => (await api.get('/projects')).data,
  });

  const { data: overdueTasks } = useQuery<Task[]>({
    queryKey: ['tasks', { view: 'overdue' }],
    queryFn: async () => (await api.get('/tasks', { params: { view: 'overdue' } })).data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Project, resource, department and country-wise reporting for leadership.
        </p>
      </div>

      {charts && (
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
            <CardTitle className="text-sm">Project Timeline & Resource Utilization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {projects?.map((p) => (
              <div key={p.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{p.name}</span>
                  <StatusBadge status={p.status} />
                </div>
                <Progress value={p.progressPercent} />
                <p className="text-xs text-muted-foreground">
                  {formatDate(p.startDate)} → {formatDate(p.endDate)} · {p.members?.length ?? 0} resources allocated
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Delayed Tasks Report</CardTitle>
          </CardHeader>
          <CardContent className="max-h-96 space-y-2 overflow-y-auto pt-0 scrollbar-thin">
            {!overdueTasks?.length ? (
              <p className="text-sm text-muted-foreground">No overdue tasks. Great job!</p>
            ) : (
              overdueTasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-sm">
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.taskNumber} {t.project ? `· ${t.project.name}` : ''} {t.assignee ? `· ${t.assignee.name}` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-destructive">Due {formatDate(t.dueDate)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
