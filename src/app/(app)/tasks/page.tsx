"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Plus, LayoutGrid, List as ListIcon, CalendarDays, Loader2, CheckSquare, MessageSquare, Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge, PriorityBadge } from "@/components/ui/tags";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { Kanban } from "@/components/tasks/kanban";
import { CalendarView } from "@/components/tasks/calendar-view";
import { TaskFormModal } from "@/components/tasks/task-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import { PRIORITIES, TASK_STATUSES, labelize } from "@/lib/enums";
import type { TaskCard } from "@/components/tasks/types";

type View = "kanban" | "list" | "calendar";
type Scope = "all" | "mine" | "today" | "overdue" | "completed";

const SCOPES: { key: Scope; label: string }[] = [
  { key: "all", label: "All Tasks" },
  { key: "mine", label: "My Tasks" },
  { key: "today", label: "Today" },
  { key: "overdue", label: "Overdue" },
  { key: "completed", label: "Completed" },
];

export default function TasksPage() {
  const user = useCurrentUser();
  const [tasks, setTasks] = React.useState<TaskCard[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [view, setView] = React.useState<View>("kanban");
  const [scope, setScope] = React.useState<Scope>("all");
  const [priority, setPriority] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [open, setOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (scope !== "all") params.set("view", scope);
      if (priority) params.set("priority", priority);
      if (status) params.set("status", status);
      setTasks(await api.get<TaskCard[]>(`/api/tasks?${params.toString()}`));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [scope, priority, status]);

  React.useEffect(() => { load(); }, [load]);

  async function move(taskId: string, newStatus: string) {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
    try {
      await api.patch(`/api/tasks/${taskId}`, { status: newStatus });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update");
      load();
    }
  }

  const views: { key: View; icon: React.ComponentType<{ className?: string }>; label: string }[] = [
    { key: "kanban", icon: LayoutGrid, label: "Board" },
    { key: "list", icon: ListIcon, label: "List" },
    { key: "calendar", icon: CalendarDays, label: "Calendar" },
  ];

  return (
    <div>
      <PageHeader title="Tasks" description="Plan, track and complete work across all projects."
        actions={can(user.role, "task:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Task</Button>} />

      {/* Scope tabs */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-lg bg-[var(--muted)] p-1">
          {SCOPES.map((s) => (
            <button key={s.key} onClick={() => setScope(s.key)}
              className={cn("whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition", scope === s.key ? "bg-[var(--card)] shadow-sm" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 rounded-lg border border-[var(--border)] p-1">
          {views.map((v) => (
            <button key={v.key} onClick={() => setView(v.key)}
              className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition", view === v.key ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}>
              <v.icon className="h-4 w-4" /> <span className="hidden sm:inline">{v.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Filter className="h-4 w-4 text-[var(--muted-foreground)]" />
        <Select value={priority} onChange={(e) => setPriority(e.target.value)} className="h-8 w-auto">
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{labelize(p)}</option>)}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-8 w-auto">
          <option value="">All Statuses</option>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
        </Select>
        <span className="ml-auto text-sm text-[var(--muted-foreground)]">{tasks.length} tasks</span>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : tasks.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No tasks found" description="Try adjusting filters or create a new task."
          action={can(user.role, "task:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Task</Button>} />
      ) : view === "kanban" ? (
        <Kanban tasks={tasks} onMove={move} />
      ) : view === "calendar" ? (
        <CalendarView tasks={tasks} />
      ) : (
        <Card><CardContent className="p-0"><div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
              <tr>
                <th className="p-3">Code</th><th className="p-3">Title</th><th className="p-3">Project</th>
                <th className="p-3">Status</th><th className="p-3">Priority</th><th className="p-3">Assignee</th><th className="p-3">Due</th><th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="border-b border-[var(--border)] transition hover:bg-[var(--muted)]">
                  <td className="p-3"><Link href={`/tasks/${t.id}`} className="font-mono text-xs text-[var(--primary)] hover:underline">{t.code}</Link></td>
                  <td className="p-3"><Link href={`/tasks/${t.id}`} className="font-medium hover:underline">{t.title}</Link></td>
                  <td className="p-3 text-[var(--muted-foreground)]">{t.project?.name ?? "—"}</td>
                  <td className="p-3"><StatusBadge status={t.status} /></td>
                  <td className="p-3"><PriorityBadge priority={t.priority} /></td>
                  <td className="p-3">{t.assignee ? <div className="flex items-center gap-2"><Avatar name={t.assignee.name} src={t.assignee.profilePicture} size={22} />{t.assignee.name}</div> : "—"}</td>
                  <td className={cn("p-3", isOverdue(t.dueDate, t.status) ? "text-red-500" : "text-[var(--muted-foreground)]")}>{formatDate(t.dueDate)}</td>
                  <td className="p-3 text-[var(--muted-foreground)]">
                    <div className="flex items-center gap-2">
                      {t._count.comments > 0 && <span className="flex items-center gap-0.5 text-xs"><MessageSquare className="h-3 w-3" />{t._count.comments}</span>}
                      {t._count.checklist > 0 && <span className="flex items-center gap-0.5 text-xs"><CheckSquare className="h-3 w-3" />{t._count.checklist}</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></CardContent></Card>
      )}

      <TaskFormModal open={open} onClose={() => setOpen(false)} onSaved={load} />
    </div>
  );
}
