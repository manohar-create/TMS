'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { ProgressBar } from '@/components/common/progress-bar';
import { StatusBadge } from '@/components/common/status-badge';
import { BarChart3, Download, Calendar, Filter, TrendingUp, Users, Globe, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { mockDashboardStats, taskCompletionData, priorityDistributionData, employeeProductivityData, countryProjectData, projectProgressData, monthlyPerformanceData } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const reportTypes = [
  { id: 'project', label: 'Project Report', icon: '📊' },
  { id: 'employee', label: 'Employee Performance', icon: '👥' },
  { id: 'task', label: 'Task Completion', icon: '✅' },
  { id: 'delayed', label: 'Delayed Tasks', icon: '⚠️' },
  { id: 'resource', label: 'Resource Utilization', icon: '📈' },
  { id: 'country', label: 'Country-wise Report', icon: '🌍' },
  { id: 'department', label: 'Department Report', icon: '🏢' },
];

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'];

export function ReportsView() {
  const { projects, tasks, users } = useAppStore();
  const [activeReport, setActiveReport] = useState('project');
  const [dateRange, setDateRange] = useState('month');

  const delayedTasks = tasks.filter(t => 
    t.status !== 'completed' && t.status !== 'cancelled' && 
    new Date() > new Date(t.dueDate)
  );

  const departmentData = [...new Set(users.map(u => u.department).filter(Boolean))].map(dept => ({
    name: dept,
    employees: users.filter(u => u.department === dept).length,
    tasks: tasks.filter(t => users.find(u => u.id === t.assigneeId)?.department === dept).length,
    completed: tasks.filter(t => users.find(u => u.id === t.assigneeId)?.department === dept && t.status === 'completed').length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" description="Comprehensive project and team analytics" icon={BarChart3}>
        <div className="flex items-center gap-2">
          <select
            value={dateRange}
            onChange={e => setDateRange(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />Export
          </Button>
        </div>
      </PageHeader>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Projects', value: projects.length, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
          { label: 'Total Tasks', value: tasks.length, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'Completed Tasks', value: tasks.filter(t => t.status === 'completed').length, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
          { label: 'Overdue Tasks', value: delayedTasks.length, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
        ].map(item => (
          <div key={item.label} className={cn('rounded-xl p-4 border border-border', item.bg)}>
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={cn('text-2xl font-bold mt-1', item.color)}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Report Type Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hidden">
        {reportTypes.map(report => (
          <button
            key={report.id}
            onClick={() => setActiveReport(report.id)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors',
              activeReport === report.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            <span>{report.icon}</span>
            <span>{report.label}</span>
          </button>
        ))}
      </div>

      {/* Report Content */}
      {activeReport === 'project' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Project Progress */}
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Project Progress Overview</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={projectProgressData} layout="vertical" barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="progress" name="Progress %" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Project Status Distribution */}
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Status Distribution</h3>
            <div className="space-y-4">
              {projects.map(p => (
                <div key={p.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-foreground truncate max-w-[150px]">{p.name}</span>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={p.status} type="project" />
                      <span className="text-xs font-bold">{p.progress}%</span>
                    </div>
                  </div>
                  <ProgressBar value={p.progress} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeReport === 'employee' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Employee Task Performance</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={employeeProductivityData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="inProgress" name="In Progress" fill="#6366f1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="overdue" name="Overdue" fill="#ef4444" radius={[3, 3, 0, 0]} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Team Workload Distribution</h3>
            <div className="space-y-4">
              {users.slice(1).map(user => {
                const userTasks = tasks.filter(t => t.assigneeId === user.id);
                const completedTasks = userTasks.filter(t => t.status === 'completed').length;
                const completion = userTasks.length > 0 ? Math.round((completedTasks / userTasks.length) * 100) : 0;
                return (
                  <div key={user.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <span className="text-xs font-semibold text-foreground">{user.name}</span>
                        <span className="text-xs text-muted-foreground ml-2">{userTasks.length} tasks</span>
                      </div>
                      <span className="text-xs font-bold text-primary">{completion}%</span>
                    </div>
                    <ProgressBar value={completion} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeReport === 'task' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Task Completion Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={taskCompletionData}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={2} fill="url(#grad1)" name="Completed" />
                <Area type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} fill="none" strokeDasharray="4 4" name="Pending" />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Priority Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={priorityDistributionData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {priorityDistributionData.map((entry, i) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeReport === 'delayed' && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Delayed/Overdue Tasks ({delayedTasks.length})</h3>
            <Button variant="outline" size="sm" className="gap-2"><Download className="w-3.5 h-3.5" />Export CSV</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  {['Task', 'Project', 'Assignee', 'Due Date', 'Priority', 'Status', 'Days Overdue'].map(h => (
                    <th key={h} className="p-3 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {delayedTasks.map(task => {
                  const daysOverdue = Math.floor((new Date().getTime() - new Date(task.dueDate).getTime()) / 86400000);
                  return (
                    <tr key={task.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="p-3"><p className="text-xs font-medium text-foreground">{task.title}</p></td>
                      <td className="p-3"><p className="text-xs text-muted-foreground">{task.projectName}</p></td>
                      <td className="p-3"><p className="text-xs text-foreground">{task.assigneeName}</p></td>
                      <td className="p-3"><p className="text-xs text-red-500">{format(new Date(task.dueDate), 'MMM d, yyyy')}</p></td>
                      <td className="p-3"><span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold', task.priority === 'critical' ? 'bg-red-100 text-red-700' : task.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700')}>{task.priority}</span></td>
                      <td className="p-3"><StatusBadge status={task.status} /></td>
                      <td className="p-3"><span className="text-xs font-bold text-red-500">{daysOverdue}d</span></td>
                    </tr>
                  );
                })}
                {delayedTasks.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-xs text-muted-foreground">🎉 No overdue tasks! Great work.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReport === 'country' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Projects by Country</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={countryProjectData} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="country" tick={{ fontSize: 10 }} width={90} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="projects" name="Projects" fill="#6366f1" radius={[0, 4, 4, 0]} />
                <Bar dataKey="tasks" name="Tasks" fill="#10b981" radius={[0, 4, 4, 0]} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Country Breakdown</h3>
            <div className="space-y-3">
              {countryProjectData.map((item, i) => (
                <div key={item.country} className="flex items-center gap-3 p-3 bg-muted/50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-foreground">{item.country}</p>
                    <p className="text-xs text-muted-foreground">{item.tasks} tasks across {item.projects} projects</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{item.projects}</p>
                    <p className="text-xs text-muted-foreground">projects</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeReport === 'department' && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">Department Performance Report</h3>
          </div>
          <div className="p-5">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={departmentData} barSize={22}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="employees" name="Employees" fill="#6366f1" radius={[3, 3, 0, 0]} />
                <Bar dataKey="tasks" name="Total Tasks" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeReport === 'resource' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Monthly Performance Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="performance" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} name="Performance %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-4">Resource Summary</h3>
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
                <p className="text-xs text-muted-foreground">Total Employees</p>
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{users.length}</p>
              </div>
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <p className="text-xs text-muted-foreground">Avg Tasks per Employee</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {Math.round(tasks.length / users.length)}
                </p>
              </div>
              <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800">
                <p className="text-xs text-muted-foreground">Overall Completion Rate</p>
                <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                  {Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100)}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
