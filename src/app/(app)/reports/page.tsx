"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, PriorityBadge } from "@/components/ui/tags";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
const COLORS = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

export default function ReportsPage() {
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get<any>("/api/reports").then(setData).catch((e) => toast.error(e instanceof Error ? e.message : "Failed")).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>;
  if (!data) return null;

  return (
    <div>
      <PageHeader title="Reports" description="Analytics across projects, people and delivery." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Project Progress</CardTitle></CardHeader><CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.projects.map((p: any) => ({ name: p.code, progress: p.progress }))}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} domain={[0, 100]} />
              <Tooltip /><Bar dataKey="progress" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Department Distribution</CardTitle></CardHeader><CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.departmentDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {data.departmentDistribution.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent></Card>
      </div>

      <Card className="mt-6"><CardHeader><CardTitle>Employee Performance</CardTitle></CardHeader><CardContent className="p-0"><div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
            <tr><th className="p-3">Employee</th><th className="p-3">Department</th><th className="p-3">Assigned</th><th className="p-3">Completed</th><th className="p-3">Overdue</th><th className="p-3 w-48">Completion Rate</th></tr>
          </thead>
          <tbody>
            {data.employeePerformance.map((e: any) => (
              <tr key={e.id} className="border-b border-[var(--border)]">
                <td className="p-3 font-medium">{e.name}</td>
                <td className="p-3 text-[var(--muted-foreground)]">{e.department ?? "—"}</td>
                <td className="p-3">{e.assigned}</td><td className="p-3 text-emerald-600">{e.completed}</td><td className="p-3 text-red-500">{e.overdue}</td>
                <td className="p-3"><div className="flex items-center gap-2"><Progress value={e.completionRate} /><span className="w-10 text-right text-xs">{e.completionRate}%</span></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></CardContent></Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Delayed Tasks</CardTitle></CardHeader><CardContent className="p-0"><div className="max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 border-b border-[var(--border)] bg-[var(--card)] text-left text-xs text-[var(--muted-foreground)]">
              <tr><th className="p-3">Task</th><th className="p-3">Assignee</th><th className="p-3">Due</th><th className="p-3">Priority</th></tr>
            </thead>
            <tbody>
              {data.delayedTasks.length === 0 ? <tr><td colSpan={4} className="p-6 text-center text-[var(--muted-foreground)]">No delayed tasks 🎉</td></tr> :
                data.delayedTasks.map((t: any) => (
                  <tr key={t.id} className="border-b border-[var(--border)]">
                    <td className="p-3"><p className="font-medium">{t.title}</p><p className="text-xs text-[var(--muted-foreground)]">{t.project?.name}</p></td>
                    <td className="p-3 text-[var(--muted-foreground)]">{t.assignee?.name ?? "—"}</td>
                    <td className="p-3 text-red-500">{formatDate(t.dueDate)}</td>
                    <td className="p-3"><PriorityBadge priority={t.priority} /></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div></CardContent></Card>

        <Card><CardHeader><CardTitle>Country-wise Report</CardTitle></CardHeader><CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.countryReport} layout="vertical" margin={{ left: 30 }}>
              <XAxis type="number" fontSize={11} allowDecimals={false} /><YAxis type="category" dataKey="name" fontSize={11} width={90} />
              <Tooltip /><Bar dataKey="projects" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent></Card>
      </div>

      <Card className="mt-6"><CardHeader><CardTitle>Project Timeline</CardTitle></CardHeader><CardContent className="p-0"><div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
            <tr><th className="p-3">Project</th><th className="p-3">Status</th><th className="p-3">Start</th><th className="p-3">End</th><th className="p-3">Tasks</th><th className="p-3">Progress</th></tr>
          </thead>
          <tbody>
            {data.projects.map((p: any) => (
              <tr key={p.id} className="border-b border-[var(--border)]">
                <td className="p-3 font-medium">{p.name}</td><td className="p-3"><StatusBadge status={p.status} /></td>
                <td className="p-3 text-[var(--muted-foreground)]">{formatDate(p.startDate)}</td><td className="p-3 text-[var(--muted-foreground)]">{formatDate(p.endDate)}</td>
                <td className="p-3">{p._count.tasks}</td>
                <td className="p-3 w-40"><div className="flex items-center gap-2"><Progress value={p.progress} /><span className="text-xs">{p.progress}%</span></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></CardContent></Card>
    </div>
  );
}
