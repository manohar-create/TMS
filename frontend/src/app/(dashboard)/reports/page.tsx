"use client";

import { useQuery } from "@tanstack/react-query";
import { reportsApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/ui/status-badge";
import { BarChart3, Users, AlertTriangle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function ReportsPage() {
  const { data: projects } = useQuery({
    queryKey: ["report-projects"],
    queryFn: () => reportsApi.projects().then((r) => r.data),
  });

  const { data: performance } = useQuery({
    queryKey: ["report-performance"],
    queryFn: () => reportsApi.employeePerformance().then((r) => r.data),
  });

  const { data: delayed } = useQuery({
    queryKey: ["report-delayed"],
    queryFn: () => reportsApi.delayedTasks().then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Analytics and performance insights</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <BarChart3 className="h-5 w-5" /><CardTitle>Project Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(projects || []).map((p: { id: string; name: string; status: string; progress: number; _count: { tasks: number; members: number } }) => (
              <div key={p.id} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{p.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <Progress value={p.progress} className="h-2 mt-2" />
                </div>
                <span className="text-xs text-muted-foreground">{p._count.tasks} tasks · {p._count.members} members</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Users className="h-5 w-5" /><CardTitle>Employee Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 font-medium">Employee</th>
                  <th className="pb-2 font-medium">Department</th>
                  <th className="pb-2 font-medium">Tasks</th>
                  <th className="pb-2 font-medium">Completed</th>
                  <th className="pb-2 font-medium">Rate</th>
                  <th className="pb-2 font-medium">Hours</th>
                </tr>
              </thead>
              <tbody>
                {(performance || []).map((u: { id: string; name: string; department?: string; stats: { total: number; completed: number; completionRate: number; totalHours: number } }) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="py-3 font-medium">{u.name}</td>
                    <td className="py-3 text-muted-foreground">{u.department || "—"}</td>
                    <td className="py-3">{u.stats.total}</td>
                    <td className="py-3">{u.stats.completed}</td>
                    <td className="py-3">{u.stats.completionRate}%</td>
                    <td className="py-3">{u.stats.totalHours}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <AlertTriangle className="h-5 w-5" /><CardTitle>Delayed Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(delayed || []).map((t: { id: string; title: string; dueDate: string; status: string; project?: { name: string }; assignee?: { name: string } }) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                <div>
                  <p className="text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-muted-foreground">{t.project?.name} · {t.assignee?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600">{formatDate(t.dueDate)}</span>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
            {!delayed?.length && <p className="text-center py-4 text-muted-foreground">No delayed tasks</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
