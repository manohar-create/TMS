"use client";

import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/ui/status-badge";
import { useAuthStore } from "@/stores/auth";
import { formatDateTime } from "@/lib/utils";
import {
  FolderKanban, CheckSquare, AlertTriangle, Clock, TrendingUp,
  Activity, Calendar, Target,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

const COLORS = ["#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444", "#10B981", "#6366F1"];

function StatCard({ title, value, icon: Icon, color, subtitle }: {
  title: string; value: number; icon: React.ElementType; color: string; subtitle?: string;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => dashboardApi.get().then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const cards = data?.cards || {};
  const charts = data?.charts || {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {data?.greeting || "Hello"}, {user?.name?.split(" ")[0]}!
        </h1>
        <p className="text-muted-foreground">{formatDateTime(data?.dateTime || new Date())}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Projects" value={cards.totalProjects || 0} icon={FolderKanban} color="bg-blue-500" />
        <StatCard title="Active Projects" value={cards.activeProjects || 0} icon={TrendingUp} color="bg-green-500" />
        <StatCard title="Pending Tasks" value={cards.pendingTasks || 0} icon={CheckSquare} color="bg-amber-500" />
        <StatCard title="Overdue Tasks" value={cards.overdueTasks || 0} icon={AlertTriangle} color="bg-red-500" subtitle={`${cards.todayTasks || 0} due today`} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Delayed Projects" value={cards.delayedProjects || 0} icon={Clock} color="bg-orange-500" />
        <StatCard title="Completed Projects" value={cards.completedProjects || 0} icon={Target} color="bg-emerald-500" />
        <StatCard title="Total Tasks" value={cards.totalTasks || 0} icon={Activity} color="bg-indigo-500" />
        <StatCard title="High Priority" value={cards.highPriorityTasks || 0} icon={AlertTriangle} color="bg-rose-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Project Progress</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(charts.projectProgress || []).map((p: { id: string; name: string; progress: number; status: string }) => (
                <div key={p.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium truncate">{p.name}</span>
                    <span className="text-muted-foreground">{p.progress}%</span>
                  </div>
                  <Progress value={p.progress} className="h-2" />
                </div>
              ))}
              {!charts.projectProgress?.length && (
                <p className="text-sm text-muted-foreground text-center py-8">No projects yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Priority Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={(charts.priorityDistribution || []).map((d: { priority: string; _count: number }) => ({
                    name: d.priority, value: d._count,
                  }))}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {(charts.priorityDistribution || []).map((_: unknown, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Monthly Performance</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={charts.monthlyPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="created" fill="#3B82F6" name="Created" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="#10B981" name="Completed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Task Completion Trend</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={charts.monthlyPerformance || []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="created" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Activity className="h-5 w-5" />
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.recentActivities || []).map((a: { id: string; description: string; createdAt: string; user?: { name: string } }) => (
                <div key={a.id} className="flex items-start gap-3 text-sm">
                  <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                  <div>
                    <p>{a.description}</p>
                    <p className="text-xs text-muted-foreground">{a.user?.name} · {formatDateTime(a.createdAt)}</p>
                  </div>
                </div>
              ))}
              {!data?.recentActivities?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Calendar className="h-5 w-5" />
            <CardTitle>Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(data?.upcomingDeadlines || []).map((t: { id: string; title: string; dueDate: string; status: string; project?: { name: string; color: string } }) => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.project?.name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={t.status} />
                    <span className="text-xs text-muted-foreground">{formatDateTime(t.dueDate)}</span>
                  </div>
                </div>
              ))}
              {!data?.upcomingDeadlines?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No upcoming deadlines</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
