"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft, Loader2, Pencil, Trash2, Send, Plus, CheckCircle2, XCircle,
  Mail, MessageSquare, Clock, Paperclip, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea, Select } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, PriorityBadge } from "@/components/ui/tags";
import { TaskFormModal } from "@/components/tasks/task-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { cn, formatDate, formatDateTime, relativeTime } from "@/lib/utils";
import { TASK_STATUSES, labelize } from "@/lib/enums";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Tab = "comments" | "activity" | "checklist" | "links";

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const [task, setTask] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [tab, setTab] = React.useState<Tab>("comments");
  const [comment, setComment] = React.useState("");
  const [newItem, setNewItem] = React.useState("");
  const [editOpen, setEditOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    try { setTask(await api.get<any>(`/api/tasks/${id}`)); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  async function patch(data: Record<string, unknown>, msg?: string) {
    try { await api.patch(`/api/tasks/${id}`, data); if (msg) toast.success(msg); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to update"); }
  }

  async function addComment() {
    if (!comment.trim()) return;
    try { await api.post(`/api/tasks/${id}/comments`, { body: comment }); setComment(""); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to comment"); }
  }

  async function addChecklist() {
    if (!newItem.trim()) return;
    try { await api.post(`/api/tasks/${id}/checklist`, { title: newItem }); setNewItem(""); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  async function toggleItem(itemId: string, done: boolean) {
    await api.patch(`/api/checklist/${itemId}`, { done });
    load();
  }

  async function del() {
    if (!confirm("Delete this task?")) return;
    try { await api.del(`/api/tasks/${id}`); toast.success("Task deleted"); router.push("/tasks"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to delete"); }
  }

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>;
  if (!task) return <p>Task not found.</p>;

  const checklistDone = task.checklist.filter((c: any) => c.done).length;
  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "comments", label: "Comments", count: task.comments.length },
    { key: "checklist", label: "Checklist", count: task.checklist.length },
    { key: "activity", label: "Activity", count: task.activities.length },
    { key: "links", label: "Links & Time" },
  ];

  return (
    <div>
      <Link href="/tasks" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ArrowLeft className="h-4 w-4" /> Back to Tasks</Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                <span className="font-mono">{task.code}</span>
                {task.project && <><span>·</span><Link href={`/projects/${task.project.id}`} className="text-[var(--primary)] hover:underline">{task.project.name}</Link></>}
              </div>
              <h1 className="mt-1 text-2xl font-bold">{task.title}</h1>
            </div>
            <div className="flex shrink-0 gap-2">
              {can(user.role, "task:create") && <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" /> Edit</Button>}
              {can(user.role, "task:delete") && <Button variant="destructive" size="sm" onClick={del}><Trash2 className="h-4 w-4" /></Button>}
            </div>
          </div>

          {task.description && <Card><CardContent className="p-5"><p className="whitespace-pre-wrap text-sm">{task.description}</p></CardContent></Card>}

          {task.approvalRequired && (
            <Card><CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">Approval:</span>
                <StatusBadge status={task.approvalStatus === "APPROVED" ? "COMPLETED" : task.approvalStatus === "REJECTED" ? "REJECTED" : "WAITING"} />
              </div>
              {can(user.role, "task:approve") && task.approvalStatus === "PENDING" && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => patch({ approvalStatus: "APPROVED" }, "Approved")}><CheckCircle2 className="h-4 w-4" /> Approve</Button>
                  <Button size="sm" variant="destructive" onClick={() => patch({ approvalStatus: "REJECTED" }, "Rejected")}><XCircle className="h-4 w-4" /> Reject</Button>
                </div>
              )}
            </CardContent></Card>
          )}

          {/* Tabs */}
          <div>
            <div className="flex gap-1 overflow-x-auto border-b border-[var(--border)]">
              {tabs.map((t) => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={cn("flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition", tab === t.key ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}>
                  {t.label}{t.count !== undefined && <span className="rounded-full bg-[var(--muted)] px-1.5 text-xs">{t.count}</span>}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {tab === "comments" && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <Avatar name={user.name} size={32} />
                    <div className="flex-1">
                      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" />
                      <div className="mt-2 flex justify-end"><Button size="sm" onClick={addComment} disabled={!comment.trim()}><Send className="h-4 w-4" /> Comment</Button></div>
                    </div>
                  </div>
                  {task.comments.map((c: any) => (
                    <div key={c.id} className="flex gap-3">
                      <Avatar name={c.user.name} src={c.user.profilePicture} size={32} />
                      <div className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                        <div className="flex items-center gap-2 text-sm"><span className="font-medium">{c.user.name}</span><span className="text-xs text-[var(--muted-foreground)]">{relativeTime(c.createdAt)}</span></div>
                        <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
                      </div>
                    </div>
                  ))}
                  {task.comments.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">No comments yet.</p>}
                </div>
              )}

              {tab === "checklist" && (
                <div className="space-y-2">
                  {task.checklist.length > 0 && (
                    <div className="mb-3"><Progress value={task.checklist.length ? (checklistDone / task.checklist.length) * 100 : 0} />
                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">{checklistDone} of {task.checklist.length} completed</p></div>
                  )}
                  {task.checklist.map((c: any) => (
                    <label key={c.id} className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-sm">
                      <input type="checkbox" checked={c.done} onChange={(e) => toggleItem(c.id, e.target.checked)} />
                      <span className={cn(c.done && "text-[var(--muted-foreground)] line-through")}>{c.title}</span>
                    </label>
                  ))}
                  <div className="flex gap-2">
                    <Input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Add checklist item…" onKeyDown={(e) => e.key === "Enter" && addChecklist()} />
                    <Button onClick={addChecklist}><Plus className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}

              {tab === "activity" && (
                <div className="space-y-3">
                  {task.activities.map((a: any) => (
                    <div key={a.id} className="flex items-start gap-3">
                      <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--muted)]"><Check className="h-3.5 w-3.5" /></div>
                      <div><p className="text-sm">{a.summary}</p><p className="text-xs text-[var(--muted-foreground)]">{a.user?.name ?? "System"} · {formatDateTime(a.createdAt)}</p></div>
                    </div>
                  ))}
                  {task.activities.length === 0 && <p className="text-sm text-[var(--muted-foreground)]">No activity yet.</p>}
                </div>
              )}

              {tab === "links" && (
                <div className="space-y-4">
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Linked Communications</h4>
                    {task.linkedEmailId ? <p className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-[var(--muted-foreground)]" /> Linked Outlook email</p> :
                     task.linkedTeamsMsg ? <p className="flex items-center gap-2 text-sm"><MessageSquare className="h-4 w-4 text-[var(--muted-foreground)]" /> Linked Teams message</p> :
                     <p className="text-sm text-[var(--muted-foreground)]">No linked emails or Teams messages.</p>}
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Related Tasks</h4>
                    {task.subtasks.length === 0 && task.dependencies.length === 0 ? <p className="text-sm text-[var(--muted-foreground)]">No related tasks.</p> : (
                      <div className="space-y-1">
                        {task.subtasks.map((s: any) => <Link key={s.id} href={`/tasks/${s.id}`} className="block rounded border border-[var(--border)] p-2 text-sm hover:bg-[var(--muted)]">↳ {s.code}: {s.title}</Link>)}
                        {task.dependencies.map((d: any) => <Link key={d.id} href={`/tasks/${d.dependsOn.id}`} className="block rounded border border-[var(--border)] p-2 text-sm hover:bg-[var(--muted)]">⛓ Depends on {d.dependsOn.code}</Link>)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Clock className="h-4 w-4" /> Time Tracking</h4>
                    <p className="text-sm text-[var(--muted-foreground)]">Estimated: {task.estimatedHours ?? "—"}h · Actual: {task.actualHours ?? "—"}h</p>
                  </div>
                  <div>
                    <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Paperclip className="h-4 w-4" /> Attachments</h4>
                    {task.attachments.length === 0 ? <p className="text-sm text-[var(--muted-foreground)]">No attachments.</p> :
                      task.attachments.map((a: any) => <p key={a.id} className="text-sm">{a.name}</p>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card><CardContent className="space-y-4 p-5">
            <div>
              <label className="text-xs text-[var(--muted-foreground)]">Status</label>
              <Select value={task.status} onChange={(e) => patch({ status: e.target.value }, "Status updated")} className="mt-1">
                {TASK_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
              </Select>
            </div>
            <div>
              <label className="text-xs text-[var(--muted-foreground)]">Completion: {task.completion}%</label>
              <input type="range" min={0} max={100} step={5} value={task.completion}
                onChange={(e) => setTask({ ...task, completion: Number(e.target.value) })}
                onMouseUp={(e) => patch({ completion: Number((e.target as HTMLInputElement).value) })}
                onTouchEnd={(e) => patch({ completion: Number((e.target as HTMLInputElement).value) })}
                className="mt-2 w-full" />
              <Progress value={task.completion} className="mt-1" />
            </div>
            <Prop label="Priority"><PriorityBadge priority={task.priority} /></Prop>
            <Prop label="Assignee">{task.assignee ? <div className="flex items-center gap-2"><Avatar name={task.assignee.name} src={task.assignee.profilePicture} size={22} />{task.assignee.name}</div> : "Unassigned"}</Prop>
            <Prop label="Reporter">{task.reporter?.name ?? "—"}</Prop>
            <Prop label="Created By">{task.createdBy?.name ?? "—"}</Prop>
            <Prop label="Entity">{task.entity?.name ?? "—"}</Prop>
            <Prop label="Team">{task.team?.name ?? "—"}</Prop>
            <Prop label="Type">{labelize(task.type)}</Prop>
            <Prop label="Source">{labelize(task.source)}</Prop>
            <Prop label="Visibility">{labelize(task.visibility)}</Prop>
            <Prop label="Start Date">{formatDate(task.startDate)}</Prop>
            <Prop label="Due Date">{formatDate(task.dueDate)}</Prop>
          </CardContent></Card>
        </div>
      </div>

      <TaskFormModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={load} initial={{
        id: task.id, title: task.title, description: task.description, projectId: task.project?.id,
        entityId: task.entity?.id, module: task.module, type: task.type, assigneeId: task.assignee?.id,
        reporterId: task.reporter?.id, teamId: task.team?.id, visibility: task.visibility,
        startDate: task.startDate, dueDate: task.dueDate, estimatedHours: task.estimatedHours,
        priority: task.priority, status: task.status, source: task.source, recurring: task.recurring,
        approvalRequired: task.approvalRequired,
      }} />
    </div>
  );
}

function Prop({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-sm first:border-0 first:pt-0"><span className="text-[var(--muted-foreground)]">{label}</span><span className="font-medium">{children}</span></div>;
}
