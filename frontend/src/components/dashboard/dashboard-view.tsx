'use client';

import { useAppStore } from '@/store/app-store';
import { StatCard } from '@/components/common/stat-card';
import { ProgressBar } from '@/components/common/progress-bar';
import { StatusBadge } from '@/components/common/status-badge';
import { PriorityBadge } from '@/components/common/priority-badge';
import {
  FolderKanban, CheckSquare, AlertTriangle, Clock, 
  TrendingUp, Users, Zap, Target, Activity, Calendar,
  ArrowRight, Bell, Settings
} from 'lucide-react';
import { mockDashboardStats, taskCompletionData, priorityDistributionData, employeeProductivityData, projectProgressData, monthlyPerformanceData, countryProjectData } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import Link from 'next/link';
import { format, isAfter, parseISO } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area, RadialBarChart, RadialBar
} from 'recharts';
import { cn } from '@/lib/utils';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function DashboardView() {
  const { currentUser, projects, tasks, notifications, dashboardWidgets } = useAppStore();
  const stats = mockDashboardStats;
  const unreadNotifications = notifications.filter(n => !n.read).slice(0, 5);
  
  const upcomingDeadlines = tasks
    .filter(t => t.dueDate && t.status !== 'completed' && t.status !== 'cancelled')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  const recentTasks = [...tasks].sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  ).slice(0, 6);

  const enabledWidgets = dashboardWidgets.filter(w => w.enabled);
  const showChart = (id: string) => enabledWidgets.some(w => w.id === id);

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Projects"
          value={stats.totalProjects}
          icon={FolderKanban}
          color="indigo"
          trend={{ value: 12, label: 'this month' }}
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects}
          icon={Activity}
          color="green"
        />
        <StatCard
          title="Delayed"
          value={stats.delayedProjects}
          icon={AlertTriangle}
          color="yellow"
        />
        <StatCard
          title="Completed"
          value={stats.completedProjects}
          icon={Target}
          color="blue"
        />
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon={CheckSquare}
          color="purple"
          trend={{ value: 8, label: 'this week' }}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          icon={Clock}
          color="indigo"
        />
        <StatCard
          title="Overdue"
          value={stats.overdueTasks}
          icon={AlertTriangle}
          color="red"
        />
        <StatCard
          title="Today's Tasks"
          value={stats.todaysTasks}
          icon={Calendar}
          color="blue"
        />
        <StatCard
          title="High Priority"
          value={stats.highPriorityTasks}
          icon={Zap}
          color="yellow"
        />
        <StatCard
          title="Team Performance"
          value={stats.teamPerformance}
          icon={Users}
          color="green"
          suffix="%"
          trend={{ value: 5, label: 'vs last month' }}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts - Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Task Completion Trend */}
          {showChart('task_completion_chart') && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Task Completion Trend</h3>
                  <p className="text-xs text-muted-foreground">Monthly overview of task completion</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={taskCompletionData}>
                  <defs>
                    <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pendingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={2} fill="url(#completedGrad)" name="Completed" />
                  <Area type="monotone" dataKey="pending" stroke="#10b981" strokeWidth={2} fill="url(#pendingGrad)" name="Pending" />
                  <Area type="monotone" dataKey="overdue" stroke="#ef4444" strokeWidth={2} fill="none" strokeDasharray="4 4" name="Overdue" />
                  <Legend />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Project Progress */}
          {showChart('project_progress_chart') && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Project Progress</h3>
                  <p className="text-xs text-muted-foreground">Progress by project</p>
                </div>
                <Link href="/projects">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    View All <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-4">
                {projects.slice(0, 5).map(project => (
                  <div key={project.id} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: project.color }} />
                        <span className="text-xs font-medium text-foreground truncate max-w-[160px]">{project.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={project.status} type="project" />
                        <span className="text-xs font-bold text-foreground">{project.progress}%</span>
                      </div>
                    </div>
                    <ProgressBar value={project.progress} size="md" />
                    <p className="text-xs text-muted-foreground">
                      {project.completedTasks} / {project.totalTasks} tasks completed
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Employee Productivity */}
          {showChart('employee_productivity') && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Employee Productivity</h3>
                  <p className="text-xs text-muted-foreground">Tasks by team member this month</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={employeeProductivityData} barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="completed" name="Completed" fill="#6366f1" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="inProgress" name="In Progress" fill="#10b981" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="overdue" name="Overdue" fill="#ef4444" radius={[3, 3, 0, 0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Priority Distribution */}
          {showChart('priority_chart') && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Priority Distribution</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={priorityDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {priorityDistributionData.map((entry, index) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {priorityDistributionData.map(item => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                    <span className="text-xs font-bold text-foreground ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Monthly Performance */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Performance</h3>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={monthlyPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="performance" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 3 }} name="Performance %" />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Personal</p>
                <p className="text-lg font-bold text-primary">{stats.personalPerformance}%</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Team Avg</p>
                <p className="text-lg font-bold text-emerald-500">{stats.teamPerformance}%</p>
              </div>
            </div>
          </Card>

          {/* Notifications */}
          {showChart('recent_activity') && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">Recent Notifications</h3>
                <Link href="/notifications">
                  <Button variant="ghost" size="sm" className="text-xs gap-1">
                    All <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {unreadNotifications.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No new notifications</p>
                ) : (
                  unreadNotifications.map(notification => (
                    <div key={notification.id} className="flex gap-3 items-start p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <div className={cn(
                        'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                        !notification.read ? 'bg-primary' : 'bg-muted'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{notification.title}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{notification.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {/* Upcoming Deadlines */}
          {showChart('upcoming_deadlines') && (
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-foreground">Upcoming Deadlines</h3>
              </div>
              <div className="space-y-3">
                {upcomingDeadlines.map(task => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <PriorityBadge priority={task.priority} showDot className="flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">{task.projectName}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-semibold text-foreground">
                          {format(new Date(task.dueDate), 'MMM d')}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Country-wise Projects */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Country-wise Project Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {countryProjectData.map(item => (
            <div key={item.country} className="text-center p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
              <p className="text-lg font-bold text-primary">{item.projects}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.country}</p>
              <p className="text-xs text-foreground font-medium mt-0.5">{item.tasks} tasks</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Tasks */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">Recent Tasks</h3>
          <Link href="/tasks">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-border">
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Task</th>
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Project</th>
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Assignee</th>
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Priority</th>
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Status</th>
                <th className="pb-2 text-xs font-semibold text-muted-foreground">Due</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.map(task => (
                <tr key={task.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-2.5 pr-4">
                    <Link href={`/tasks/${task.id}`} className="hover:text-primary">
                      <p className="text-xs font-medium text-foreground truncate max-w-[180px]">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.taskId}</p>
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4">
                    <p className="text-xs text-muted-foreground truncate max-w-[120px]">{task.projectName}</p>
                  </td>
                  <td className="py-2.5 pr-4">
                    <p className="text-xs text-foreground">{task.assigneeName.split(' ')[0]}</p>
                  </td>
                  <td className="py-2.5 pr-4">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-2.5">
                    <p className="text-xs text-muted-foreground">{format(new Date(task.dueDate), 'MMM d')}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
