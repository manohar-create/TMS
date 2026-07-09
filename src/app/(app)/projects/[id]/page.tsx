"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  FolderKanban, Pencil, Trash2, Loader2, ArrowLeft, Plus, Building2, CheckSquare, Users2, Flag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge, PriorityBadge } from "@/components/ui/tags";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { EntityFormModal } from "@/components/entities/entity-form-modal";
import { TaskFormModal } from "@/components/tasks/task-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { formatDate, parseJSON, cn } from "@/lib/utils";
import { labelize } from "@/lib/enums";

type Tab = "overview" | "tasks" | "entities" | "team" | "milestones";

interface Detail {
  id: string; name: string; code: string; customerName?: string | null; client?: string | null;
  country?: string | null; state?: string | null; city?: string | null; description?: string | null;
  status: string; type?: string | null; priority: string; progress: number; color?: string | null;
  budget?: number | null; currency?: string | null; startDate?: string | null; endDate?: string | null;
  modules?: string | null; departments?: string | null; tags?: string | null; notes?: string | null;
  manager?: { id: string; name: string; profilePicture?: string | null } | null;
  members: { id: string; permissions?: string | null; user: { id: string; name: string; email: string; role: string; profilePicture?: string | null } }[];
  entities: { id: string; name: string; code: string; country?: string | null; status: string; _count: { tasks: number } }[];
  milestones: { id: string; name: string; status: string; dueDate?: string | null }[];
  _count: { tasks: number };
}

interface TaskRow {
  id: string; code: string; title: string; status: string; priority: string; dueDate?: string | null;
  assignee?: { name: string; profilePicture?: string | null } | null;
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const [project, setProject] = React.useState<Detail | null>(null);
  const [tasks, setTasks] = React.useState<TaskRow[]>([]);
  const [tab, setTab] = React.useState<Tab>("overview");
  const [loading, setLoading] = React.useState(true);
  const [editOpen, setEditOpen] = React.useState(false);
  const [entityOpen, setEntityOpen] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const [p, t] = await Promise.all([
        api.get<Detail>(`/api/projects/${id}`),
        api.get<TaskRow[]>(`/api/tasks?projectId=${id}`),
      ]);
      setProject(p);
      setTasks(t);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  async function del() {
    if (!confirm("Delete this project and all its tasks? This cannot be undone.")) return;
    try {
      await api.del(`/api/projects/${id}`);
      toast.success("Project deleted");
      router.push("/projects");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete");
    }
  }

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>;
  if (!project) return <p>Project not found.</p>;

  const modules = parseJSON<string[]>(project.modules, []);
  const departments = parseJSON<string[]>(project.departments, []);
  const tags = parseJSON<string[]>(project.tags, []);

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { key: "overview", label: "Overview", icon: FolderKanban },
    { key: "tasks", label: "Tasks", icon: CheckSquare, count: tasks.length },
    { key: "entities", label: "Entities", icon: Building2, count: project.entities.length },
    { key: "team", label: "Team & Permissions", icon: Users2, count: project.members.length },
    { key: "milestones", label: "Milestones", icon: Flag, count: project.milestones.length },
  ];

  return (
    <div>
      <Link href="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl text-white" style={{ background: project.color ?? "#6366f1" }}>
            <FolderKanban className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="text-sm text-[var(--muted-foreground)]">
              {project.code} · {project.customerName ?? "—"} {project.country ? `· ${project.country}` : ""}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {can(user.role, "project:edit") && (
            <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" /> Edit</Button>
          )}
          {can(user.role, "project:delete") && (
            <Button variant="destructive" onClick={del}><Trash2 className="h-4 w-4" /> Delete</Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Card><CardContent className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Progress</p>
          <p className="text-2xl font-bold">{project.progress}%</p>
          <Progress value={project.progress} className="mt-2" />
        </CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--muted-foreground)]">Tasks</p><p className="text-2xl font-bold">{project._count.tasks}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--muted-foreground)]">Entities</p><p className="text-2xl font-bold">{project.entities.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--muted-foreground)]">Members</p><p className="text-2xl font-bold">{project.members.length}</p></CardContent></Card>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-[var(--border)]">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition",
              tab === t.key
                ? "border-[var(--primary)] text-[var(--primary)]"
                : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
            )}
          >
            <t.icon className="h-4 w-4" /> {t.label}
            {t.count !== undefined && <span className="rounded-full bg-[var(--muted)] px-1.5 text-xs">{t.count}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2"><CardContent className="p-5">
              <h3 className="mb-3 font-semibold">Details</h3>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <Detail2 label="Type" value={labelize(project.type)} />
                <Detail2 label="Priority"><PriorityBadge priority={project.priority} /></Detail2>
                <Detail2 label="Manager" value={project.manager?.name ?? "Unassigned"} />
                <Detail2 label="Budget" value={project.budget ? `${project.currency} ${project.budget.toLocaleString()}` : "—"} />
                <Detail2 label="Start Date" value={formatDate(project.startDate)} />
                <Detail2 label="End Date" value={formatDate(project.endDate)} />
                <Detail2 label="Location" value={[project.city, project.state, project.country].filter(Boolean).join(", ") || "—"} />
                <Detail2 label="Client" value={project.client ?? "—"} />
              </dl>
              {project.description && (
                <>
                  <h3 className="mb-2 mt-5 font-semibold">Description</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">{project.description}</p>
                </>
              )}
            </CardContent></Card>
            <div className="space-y-4">
              <Card><CardContent className="p-5">
                <h3 className="mb-2 font-semibold">Modules</h3>
                <div className="flex flex-wrap gap-1.5">
                  {modules.length ? modules.map((m) => <span key={m} className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs text-[var(--accent-foreground)]">{m}</span>) : <span className="text-sm text-[var(--muted-foreground)]">None</span>}
                </div>
                <h3 className="mb-2 mt-4 font-semibold">Departments</h3>
                <div className="flex flex-wrap gap-1.5">
                  {departments.length ? departments.map((m) => <span key={m} className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs">{m}</span>) : <span className="text-sm text-[var(--muted-foreground)]">None</span>}
                </div>
                <h3 className="mb-2 mt-4 font-semibold">Tags</h3>
                <div className="flex flex-wrap gap-1.5">
                  {tags.length ? tags.map((m) => <span key={m} className="rounded-full bg-[var(--muted)] px-2.5 py-0.5 text-xs">#{m}</span>) : <span className="text-sm text-[var(--muted-foreground)]">None</span>}
                </div>
              </CardContent></Card>
            </div>
          </div>
        )}

        {tab === "tasks" && (
          <div>
            <div className="mb-3 flex justify-end">
              {can(user.role, "task:create") && <Button onClick={() => setTaskOpen(true)}><Plus className="h-4 w-4" /> Add Task</Button>}
            </div>
            <TaskTable tasks={tasks} />
          </div>
        )}

        {tab === "entities" && (
          <div>
            <div className="mb-3 flex justify-end">
              {can(user.role, "entity:create") && <Button onClick={() => setEntityOpen(true)}><Plus className="h-4 w-4" /> Add Entity</Button>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.entities.map((e) => (
                <Link key={e.id} href={`/entities/${e.id}`}>
                  <Card className="transition hover:shadow-md"><CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-[var(--muted-foreground)]" />
                        <span className="font-medium">{e.name}</span>
                      </div>
                      <StatusBadge status={e.status} />
                    </div>
                    <p className="mt-2 text-xs text-[var(--muted-foreground)]">{e.code} · {e._count.tasks} tasks</p>
                  </CardContent></Card>
                </Link>
              ))}
              {project.entities.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">No entities yet.</p>}
            </div>
          </div>
        )}

        {tab === "team" && (
          <Card><CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
                  <tr>
                    <th className="p-3">Member</th><th className="p-3">Role</th>
                    <th className="p-3">View</th><th className="p-3">Edit</th><th className="p-3">Create Tasks</th>
                    <th className="p-3">Upload</th><th className="p-3">Approve</th>
                  </tr>
                </thead>
                <tbody>
                  {project.members.map((m) => {
                    const perms = parseJSON<Record<string, boolean>>(m.permissions, {});
                    return (
                      <tr key={m.id} className="border-b border-[var(--border)]">
                        <td className="p-3"><div className="flex items-center gap-2"><Avatar name={m.user.name} src={m.user.profilePicture} size={26} />{m.user.name}</div></td>
                        <td className="p-3">{labelize(m.user.role)}</td>
                        {["view", "edit", "createTasks", "uploadDocuments", "approveTasks"].map((k) => (
                          <td key={k} className="p-3">{perms[k] ? "✅" : "—"}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent></Card>
        )}

        {tab === "milestones" && (
          <div className="space-y-3">
            {project.milestones.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No milestones yet.</p>
            ) : project.milestones.map((m) => (
              <Card key={m.id}><CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3"><Flag className="h-4 w-4 text-[var(--primary)]" /><span className="font-medium">{m.name}</span></div>
                <div className="flex items-center gap-3 text-sm"><span className="text-[var(--muted-foreground)]">Due {formatDate(m.dueDate)}</span><StatusBadge status={m.status} /></div>
              </CardContent></Card>
            ))}
          </div>
        )}
      </div>

      <ProjectFormModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={load} initial={{
        id: project.id, name: project.name, code: project.code, customerName: project.customerName,
        client: project.client, country: project.country, state: project.state, city: project.city,
        startDate: project.startDate, endDate: project.endDate, managerId: project.manager?.id,
        status: project.status, type: project.type ?? undefined, priority: project.priority,
        budget: project.budget, currency: project.currency, color: project.color, description: project.description,
        modules, departments, tags, notes: project.notes,
      }} />
      <EntityFormModal open={entityOpen} onClose={() => setEntityOpen(false)} onSaved={load} projectId={project.id} />
      <TaskFormModal open={taskOpen} onClose={() => setTaskOpen(false)} onSaved={load} defaults={{ projectId: project.id }} />
    </div>
  );
}

function Detail2({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-[var(--muted-foreground)]">{label}</dt>
      <dd className="mt-0.5 font-medium">{children ?? value}</dd>
    </div>
  );
}

export function TaskTable({ tasks }: { tasks: TaskRow[] }) {
  if (tasks.length === 0) return <p className="text-sm text-[var(--muted-foreground)]">No tasks yet.</p>;
  return (
    <Card><CardContent className="p-0"><div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
          <tr><th className="p-3">Code</th><th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Priority</th><th className="p-3">Assignee</th><th className="p-3">Due</th></tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className="border-b border-[var(--border)] transition hover:bg-[var(--muted)]">
              <td className="p-3"><Link href={`/tasks/${t.id}`} className="font-mono text-xs text-[var(--primary)] hover:underline">{t.code}</Link></td>
              <td className="p-3"><Link href={`/tasks/${t.id}`} className="hover:underline">{t.title}</Link></td>
              <td className="p-3"><StatusBadge status={t.status} /></td>
              <td className="p-3"><PriorityBadge priority={t.priority} /></td>
              <td className="p-3">{t.assignee ? <div className="flex items-center gap-2"><Avatar name={t.assignee.name} src={t.assignee.profilePicture} size={22} />{t.assignee.name}</div> : "—"}</td>
              <td className="p-3 text-[var(--muted-foreground)]">{formatDate(t.dueDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div></CardContent></Card>
  );
}
