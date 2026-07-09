'use client';

import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/app-shell';
import { Card, ProgressBar, StatCard } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

const COLORS = ['#0f766e', '#1d4ed8', '#c2410c', '#d97706', '#059669', '#7c3aed'];

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard')
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="animate-fadeUp">
          <p className="text-sm muted">
            {data ? formatDateTime(data.greeting.date) : 'Loading…'}
          </p>
          <h1 className="page-title mt-1">
            {data ? `${data.greeting.message}, ${data.greeting.name}` : 'Welcome'}
          </h1>
          <p className="mt-2 max-w-2xl muted">
            Your delivery pulse across projects, tasks, teams, and upcoming deadlines.
          </p>
        </section>

        {error ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div>
        ) : null}

        {data ? (
          <>
            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total Projects" value={data.cards.totalProjects} accent="#0f766e" />
              <StatCard label="Active Projects" value={data.cards.activeProjects} accent="#1d4ed8" />
              <StatCard label="Delayed Projects" value={data.cards.delayedProjects} accent="#dc2626" />
              <StatCard label="Completed Projects" value={data.cards.completedProjects} accent="#059669" />
              <StatCard label="Total Tasks" value={data.cards.totalTasks} />
              <StatCard label="Pending Tasks" value={data.cards.pendingTasks} accent="#d97706" />
              <StatCard label="Overdue Tasks" value={data.cards.overdueTasks} accent="#dc2626" />
              <StatCard label="Today's Tasks" value={data.cards.todaysTasks} accent="#0ea5e9" />
              <StatCard label="High Priority" value={data.cards.highPriorityTasks} accent="#c2410c" />
              <StatCard label="Team Performance" value={data.cards.teamPerformance} hint="avg completed" />
              <StatCard
                label="Personal Performance"
                value={`${data.cards.personalPerformance}%`}
                hint="completion rate"
              />
            </section>

            <section className="grid gap-4 xl:grid-cols-2">
              <Card>
                <h3 className="font-display text-xl">Project Progress</h3>
                <div className="mt-4 space-y-4">
                  {data.charts.projectProgress.map((p: any) => (
                    <div key={p.name}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{p.name}</span>
                        <span className="muted">{p.progress}%</span>
                      </div>
                      <ProgressBar value={p.progress} />
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Priority Distribution</h3>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.charts.priorityDistribution}
                        dataKey="count"
                        nameKey="priority"
                        innerRadius={55}
                        outerRadius={90}
                      >
                        {data.charts.priorityDistribution.map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Monthly Performance</h3>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.charts.monthlyPerformance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="created" fill="#1d4ed8" radius={6} />
                      <Bar dataKey="completed" fill="#0f766e" radius={6} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Country-wise Projects</h3>
                <div className="mt-4 h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.charts.countryWiseProjects}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                      <XAxis dataKey="country" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#c2410c" radius={6} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </section>

            <section className="grid gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-1">
                <h3 className="font-display text-xl">Upcoming Deadlines</h3>
                <div className="mt-4 space-y-3">
                  {data.upcomingDeadlines.map((t: any) => (
                    <div key={t.id} className="rounded-xl border border-[var(--line)] p-3">
                      <p className="text-sm font-medium">{t.title}</p>
                      <p className="mt-1 text-xs muted">
                        {t.project?.name} · due {formatDateTime(t.dueDate)}
                      </p>
                    </div>
                  ))}
                  {!data.upcomingDeadlines.length ? (
                    <p className="text-sm muted">No upcoming deadlines</p>
                  ) : null}
                </div>
              </Card>

              <Card className="xl:col-span-1">
                <h3 className="font-display text-xl">Recent Activities</h3>
                <div className="mt-4 space-y-3">
                  {data.recentActivities.map((a: any) => (
                    <div key={a.id} className="border-b border-[var(--line)] pb-3 last:border-0">
                      <p className="text-sm">{a.message}</p>
                      <p className="mt-1 text-xs muted">
                        {a.user?.name} · {formatDateTime(a.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="xl:col-span-1">
                <h3 className="font-display text-xl">Notifications</h3>
                <div className="mt-4 space-y-3">
                  {data.notifications.map((n: any) => (
                    <div key={n.id} className="rounded-xl bg-[var(--brand-soft)] p-3">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="mt-1 text-xs muted">{n.message}</p>
                    </div>
                  ))}
                  {!data.notifications.length ? (
                    <p className="text-sm muted">You are all caught up</p>
                  ) : null}
                </div>
              </Card>
            </section>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
