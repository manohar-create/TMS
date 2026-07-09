"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import { projectsApi, entitiesApi, tasksApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, PriorityDot } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Building2, CheckSquare } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { data: project, isLoading } = useQuery({
    queryKey: ["project", id],
    queryFn: () => projectsApi.get(id).then((r) => r.data),
  });

  const { data: entities } = useQuery({
    queryKey: ["entities", id],
    queryFn: () => entitiesApi.byProject(id).then((r) => r.data),
    enabled: !!id,
  });

  const { data: tasksData } = useQuery({
    queryKey: ["tasks", id],
    queryFn: () => tasksApi.list({ projectId: id }).then((r) => r.data),
    enabled: !!id,
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  if (!project) return <p>Project not found</p>;

  const tasks = tasksData?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/projects"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: project.color + "20", color: project.color }}>
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <p className="text-muted-foreground">{project.code} · {project.customerName}</p>
            </div>
            <StatusBadge status={project.status} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Project Overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">{project.description || "No description"}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><p className="text-muted-foreground">Country</p><p className="font-medium">{project.country || "—"}</p></div>
              <div><p className="text-muted-foreground">Manager</p><p className="font-medium">{project.manager?.name || "—"}</p></div>
              <div><p className="text-muted-foreground">Start Date</p><p className="font-medium">{formatDate(project.startDate)}</p></div>
              <div><p className="text-muted-foreground">End Date</p><p className="font-medium">{formatDate(project.endDate)}</p></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Progress</span>
                <span className="font-semibold">{project.progress}%</span>
              </div>
              <Progress value={project.progress} className="h-3" />
              <p className="text-xs text-muted-foreground mt-1">Auto-calculated from completed tasks / total tasks</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Users className="h-5 w-5" /><CardTitle>Team Members</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(project.members || []).map((m: { user: { id: string; name: string; email: string; department?: string } }) => (
                <div key={m.user.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">
                    {m.user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.department}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Building2 className="h-5 w-5" /><CardTitle>Entities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            {(entities || []).map((e: { id: string; name: string; code: string; country?: string; status: string; _count: { tasks: number } }) => (
              <div key={e.id} className="p-4 rounded-lg border hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">{e.name}</h4>
                  <StatusBadge status={e.status} />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{e.code} · {e.country}</p>
                <p className="text-xs mt-2">{e._count.tasks} tasks</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2"><CheckSquare className="h-5 w-5" /><CardTitle>Tasks</CardTitle></div>
          <Link href={`/tasks?projectId=${id}`}><Button variant="outline" size="sm">View All</Button></Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {tasks.slice(0, 10).map((t: { id: string; title: string; status: string; priority: string; assignee?: { name: string } }) => (
              <Link key={t.id} href={`/tasks/${t.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <PriorityDot priority={t.priority} />
                  <span className="text-sm font-medium truncate">{t.title}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-muted-foreground">{t.assignee?.name}</span>
                  <StatusBadge status={t.status} />
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
