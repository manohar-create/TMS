"use client";

import { Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { tasksApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityDot } from "@/components/ui/status-badge";
import { Plus, List, LayoutGrid, Calendar } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

const VIEWS = [
  { key: "", label: "All Tasks", icon: List },
  { key: "my", label: "My Tasks", icon: List },
  { key: "today", label: "Today", icon: Calendar },
  { key: "overdue", label: "Overdue", icon: Calendar },
  { key: "completed", label: "Completed", icon: List },
  { key: "team", label: "Team Tasks", icon: LayoutGrid },
];

const KANBAN_COLUMNS = ["NEW", "OPEN", "IN_PROGRESS", "WAITING", "BLOCKED", "COMPLETED"];

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
      <TasksContent />
    </Suspense>
  );
}

function TasksContent() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("projectId") || undefined;
  const [view, setView] = useState("");
  const [displayMode, setDisplayMode] = useState<"list" | "kanban">("list");

  const { data, isLoading } = useQuery({
    queryKey: ["tasks", view, projectId],
    queryFn: () => tasksApi.list({ view: view || undefined, projectId, limit: 100 }).then((r) => r.data),
  });

  const tasks = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-muted-foreground">{data?.total || 0} tasks found</p>
        </div>
        <Link href="/tasks/new"><Button><Plus className="h-4 w-4" /> Create Task</Button></Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Button key={v.key} variant={view === v.key ? "default" : "outline"} size="sm" onClick={() => setView(v.key)}>
            {v.label}
          </Button>
        ))}
        <div className="ml-auto flex gap-1">
          <Button variant={displayMode === "list" ? "default" : "ghost"} size="icon" onClick={() => setDisplayMode("list")}>
            <List className="h-4 w-4" />
          </Button>
          <Button variant={displayMode === "kanban" ? "default" : "ghost"} size="icon" onClick={() => setDisplayMode("kanban")}>
            <LayoutGrid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
      ) : displayMode === "kanban" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = tasks.filter((t: { status: string }) => t.status === col);
            return (
              <div key={col} className="min-w-[280px] flex-shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold">{col.replace(/_/g, " ")}</h3>
                  <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">{colTasks.length}</span>
                </div>
                <div className="space-y-2">
                  {colTasks.map((t: { id: string; title: string; priority: string; assignee?: { name: string }; dueDate?: string }) => (
                    <Link key={t.id} href={`/tasks/${t.id}`}>
                      <Card className="hover:shadow-md transition-shadow cursor-pointer">
                        <CardContent className="p-3">
                          <p className="text-sm font-medium">{t.title}</p>
                          <div className="flex items-center justify-between mt-2">
                            <PriorityDot priority={t.priority} />
                            <span className="text-xs text-muted-foreground">{formatDate(t.dueDate)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {tasks.map((t: {
                id: string; title: string; status: string; priority: string;
                taskNumber: number; dueDate?: string;
                project?: { name: string; color: string };
                assignee?: { name: string };
              }) => (
                <Link key={t.id} href={`/tasks/${t.id}`} className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors">
                  <span className="text-xs text-muted-foreground w-12">#{t.taskNumber}</span>
                  <PriorityDot priority={t.priority} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.project?.name}</p>
                  </div>
                  <span className="text-xs text-muted-foreground hidden md:block">{t.assignee?.name || "Unassigned"}</span>
                  <span className="text-xs text-muted-foreground hidden md:block">{formatDate(t.dueDate)}</span>
                  <StatusBadge status={t.status} />
                </Link>
              ))}
              {!tasks.length && <p className="text-center py-12 text-muted-foreground">No tasks found</p>}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
