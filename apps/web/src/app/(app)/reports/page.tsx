'use client';

import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { PRIORITY_COLORS, PROJECT_STATUS_COLORS, STATUS_COLORS, STATUS_LABELS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';

const STATUS_PIE: Record<string, string> = {
  NEW: '#94a3b8', OPEN: '#38bdf8', ASSIGNED: '#3b82f6', IN_PROGRESS: '#6366f1',
  WAITING: '#f59e0b', BLOCKED: '#ef4444', COMPLETED: '#10b981', CLOSED: '#14b8a6',
  REJECTED: '#f43f5e', CANCELLED: '#71717a',
};

export default function ReportsPage() {
  const [tab, setTab] = useState('projects');
  const [projects, setProjects] = useState<any[]>([]);
  const [performance, setPerformance] = useState<any[]>([]);
  const [delayed, setDelayed] = useState<any[]>([]);
  const [completion, setCompletion] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [utilization, setUtilization] = useState<any[]>([]);

  useEffect(() => {
    api('/reports/projects').then(setProjects).catch(() => {});
    api('/reports/employee-performance').then(setPerformance).catch(() => {});
    api('/reports/delayed-tasks').then(setDelayed).catch(() => {});
    api('/reports/task-completion').then(setCompletion).catch(() => {});
    api('/reports/countries').then(setCountries).catch(() => {});
    api('/reports/departments').then(setDepartments).catch(() => {});
    api('/reports/resource-utilization').then(setUtilization).catch(() => {});
  }, []);

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Analytics across projects, people and countries</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="projects">Project Report</TabsTrigger>
          <TabsTrigger value="performance">Employee Performance</TabsTrigger>
          <TabsTrigger value="completion">Task Completion</TabsTrigger>
          <TabsTrigger value="delayed">Delayed Tasks</TabsTrigger>
          <TabsTrigger value="utilization">Resource Utilization</TabsTrigger>
          <TabsTrigger value="countries">Country-wise</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
        </TabsList>

        <TabsContent value="projects">
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  {['Project', 'Manager', 'Status', 'Priority', 'Country', 'Tasks', 'Overdue', 'Progress', 'Timeline', 'Budget'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-accent/40">
                    <td className="px-4 py-2.5">
                      <Link href={`/projects/${p.id}`} className="font-medium hover:text-primary hover:underline">{p.name}</Link>
                      <span className="block text-xs text-muted-foreground">{p.code}</span>
                    </td>
                    <td className="px-4 py-2.5">{p.manager}</td>
                    <td className="px-4 py-2.5"><Badge className={PROJECT_STATUS_COLORS[p.status]}>{p.status.replace('_', ' ')}</Badge></td>
                    <td className="px-4 py-2.5"><Badge className={PRIORITY_COLORS[p.priority]}>{p.priority}</Badge></td>
                    <td className="px-4 py-2.5">{p.country ?? '—'}</td>
                    <td className="px-4 py-2.5">{p.completedTasks}/{p.totalTasks}</td>
                    <td className="px-4 py-2.5">
                      {p.overdueTasks > 0 ? <span className="font-medium text-red-500">{p.overdueTasks}</span> : 0}
                    </td>
                    <td className="w-36 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={p.progress} className="h-1.5" />
                        <span className="text-xs">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs">{formatDate(p.startDate)} → {formatDate(p.endDate)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5">{p.budget ? `${Number(p.budget).toLocaleString()} ${p.currency}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="performance">
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  {['Employee', 'Department', 'Assigned', 'Completed', 'Overdue', 'Hours Logged', 'Completion Rate'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {performance.map((u) => (
                  <tr key={u.id} className="border-b last:border-0 hover:bg-accent/40">
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2">
                        <Avatar name={u.name} size="sm" />
                        <span>
                          <span className="block font-medium">{u.name}</span>
                          <span className="block text-xs text-muted-foreground">{u.designation ?? ''}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{u.department ?? '—'}</td>
                    <td className="px-4 py-2.5">{u.assigned}</td>
                    <td className="px-4 py-2.5">{u.completed}</td>
                    <td className="px-4 py-2.5">{u.overdue > 0 ? <span className="font-medium text-red-500">{u.overdue}</span> : 0}</td>
                    <td className="px-4 py-2.5">{u.hoursLogged}h</td>
                    <td className="w-40 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={u.completionRate} className="h-1.5" />
                        <span className="text-xs">{u.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="completion">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-sm">Distribution by status</CardTitle></CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={completion} dataKey="count" nameKey="status" outerRadius={110} label={(e: any) => `${e.pct}%`}>
                      {completion.map((c) => <Cell key={c.status} fill={STATUS_PIE[c.status] ?? '#94a3b8'} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {completion.map((c) => (
                  <div key={c.status} className="flex items-center gap-3">
                    <Badge className={STATUS_COLORS[c.status]}>{STATUS_LABELS[c.status]}</Badge>
                    <Progress value={c.pct} className="h-1.5 flex-1" />
                    <span className="w-16 text-right text-sm">{c.count} ({c.pct}%)</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="delayed">
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  {['Task', 'Project', 'Assignee', 'Priority', 'Status', 'Due Date', 'Days Late'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {delayed.map((t) => {
                  const daysLate = Math.floor((Date.now() - new Date(t.dueDate).getTime()) / 86400000);
                  return (
                    <tr key={t.id} className="border-b last:border-0 hover:bg-accent/40">
                      <td className="px-4 py-2.5">
                        <Link href={`/tasks/${t.id}`} className="font-medium hover:text-primary hover:underline">
                          TF-{t.taskNumber} {t.title}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5">{t.project?.name ?? '—'}</td>
                      <td className="px-4 py-2.5">{t.assignee?.name ?? 'Unassigned'}</td>
                      <td className="px-4 py-2.5"><Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge></td>
                      <td className="px-4 py-2.5"><Badge className={STATUS_COLORS[t.status]}>{STATUS_LABELS[t.status]}</Badge></td>
                      <td className="whitespace-nowrap px-4 py-2.5">{formatDate(t.dueDate)}</td>
                      <td className="px-4 py-2.5 font-semibold text-red-500">{daysLate}d</td>
                    </tr>
                  );
                })}
                {delayed.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">No delayed tasks 🎉</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="utilization">
          <Card>
            <CardHeader><CardTitle className="text-sm">Hours logged (last 30 days, vs ~176h capacity)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {utilization.length === 0 && <p className="text-sm text-muted-foreground">No time logs in the last 30 days.</p>}
              {utilization.map((u) => (
                <div key={u.user} className="flex items-center gap-3">
                  <span className="w-40 truncate text-sm font-medium">{u.user}</span>
                  <span className="w-24 truncate text-xs text-muted-foreground">{u.department}</span>
                  <Progress value={u.utilizationPct} className="h-2 flex-1" />
                  <span className="w-24 text-right text-sm">{u.hoursLogged}h ({u.utilizationPct}%)</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="countries">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-sm">Projects by country</CardTitle></CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={countries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                    <XAxis dataKey="country" fontSize={12} stroke="currentColor" />
                    <YAxis fontSize={12} stroke="currentColor" allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="projects" fill="#6366f1" radius={[4, 4, 0, 0]} name="Projects" />
                    <Bar dataKey="tasks" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Tasks" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Details</CardTitle></CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                      <th className="py-2 font-medium">Country</th>
                      <th className="py-2 font-medium">Projects</th>
                      <th className="py-2 font-medium">Tasks</th>
                      <th className="py-2 font-medium">Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {countries.map((c) => (
                      <tr key={c.country} className="border-b last:border-0">
                        <td className="py-2 font-medium">{c.country}</td>
                        <td className="py-2">{c.projects}</td>
                        <td className="py-2">{c.tasks}</td>
                        <td className="py-2">{c.completed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments">
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  {['Department', 'Employees', 'Assigned Tasks', 'Completed', 'Completion Rate'].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d.department} className="border-b last:border-0 hover:bg-accent/40">
                    <td className="px-4 py-2.5 font-medium">{d.department}</td>
                    <td className="px-4 py-2.5">{d.employees}</td>
                    <td className="px-4 py-2.5">{d.assigned}</td>
                    <td className="px-4 py-2.5">{d.completed}</td>
                    <td className="w-48 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Progress value={d.completionRate} className="h-1.5" />
                        <span className="text-xs">{d.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
