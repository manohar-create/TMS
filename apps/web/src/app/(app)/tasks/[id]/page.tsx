'use client';

import {
  ArrowLeft, CheckCircle2, Download, FileText, Link2, Loader2, Mail,
  MessageSquare, Paperclip, Pencil, Plus, SmilePlus, ThumbsUp, Timer, Trash2, XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api, uploadFile } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import {
  PRIORITY_COLORS, SOURCE_LABELS, STATUS_COLORS, STATUS_LABELS, TASK_STATUSES,
} from '@/lib/constants';
import { cn, formatDate, relativeTime } from '@/lib/utils';

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isLeadOrAbove } = useAuth();
  const [task, setTask] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [checklistTitle, setChecklistTitle] = useState('');
  const [hours, setHours] = useState('');
  const [timeNote, setTimeNote] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api(`/tasks/${id}`).then(setTask).catch((e) => {
      toast.error(e.message);
      router.push('/tasks');
    });
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  if (!task) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const setStatus = async (status: string) => {
    try {
      await api(`/tasks/${id}`, { method: 'PATCH', json: { status } });
      toast.success(`Status → ${STATUS_LABELS[status]}`);
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    // parse @mentions of known participants by name
    const mentions: string[] = [];
    try {
      await api(`/tasks/${id}/comments`, { method: 'POST', json: { body: comment, mentions } });
      setComment('');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const react = async (commentId: string, emoji: string) => {
    try { await api(`/tasks/comments/${commentId}/react`, { method: 'POST', json: { emoji } }); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  const addChecklist = async () => {
    if (!checklistTitle.trim()) return;
    await api(`/tasks/${id}/checklist`, { method: 'POST', json: { title: checklistTitle } });
    setChecklistTitle('');
    load();
  };

  const toggleItem = async (itemId: string, done: boolean) => {
    await api(`/tasks/checklist/${itemId}`, { method: 'PATCH', json: { done } });
    load();
  };

  const logTime = async () => {
    if (!hours) return;
    try {
      await api(`/tasks/${id}/time-logs`, { method: 'POST', json: { hours: Number(hours), note: timeNote } });
      setHours(''); setTimeNote('');
      toast.success('Time logged');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const approve = async (approved: boolean) => {
    const note = prompt(approved ? 'Approval note (optional)' : 'Rejection reason') ?? undefined;
    try {
      await api(`/tasks/${id}/approve`, { method: 'POST', json: { approved, note } });
      toast.success(approved ? 'Task approved and closed' : 'Task rejected');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const upload = async (file: File) => {
    try {
      await uploadFile(file, { taskId: id });
      toast.success('File uploaded');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const doneChecklist = task.checklist.filter((c: any) => c.done).length;
  const isEmailOrTeams = task.source === 'EMAIL' || task.source === 'TEAMS';

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">
            TF-{task.taskNumber}
            {task.project && <> · <Link className="hover:underline" href={`/projects/${task.project.id}`}>{task.project.name}</Link></>}
            {task.entity && <> · {task.entity.name}</>}
          </p>
          <h1 className="truncate text-xl font-bold tracking-tight">{task.title}</h1>
        </div>
        <Select className="w-40" value={task.status} onChange={(e) => setStatus(e.target.value)}>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
        <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>
        {isLeadOrAbove && task.status === 'COMPLETED' && task.approvalRequired && (
          <>
            <Button onClick={() => approve(true)}><CheckCircle2 /> Approve</Button>
            <Button variant="destructive" onClick={() => approve(false)}><XCircle /> Reject</Button>
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Info */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Task Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {task.description && <p className="whitespace-pre-wrap text-sm">{task.description}</p>}
              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <Info label="Status"><Badge className={STATUS_COLORS[task.status]}>{STATUS_LABELS[task.status]}</Badge></Info>
                <Info label="Priority"><Badge className={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge></Info>
                <Info label="Source"><Badge className="bg-secondary text-secondary-foreground">{SOURCE_LABELS[task.source]}</Badge></Info>
                <Info label="Assignee">{task.assignee ? <span className="flex items-center gap-1.5"><Avatar name={task.assignee.name} size="xs" />{task.assignee.name}</span> : 'Unassigned'}</Info>
                <Info label="Reporter">{task.reporter?.name ?? '—'}</Info>
                <Info label="Created by">{task.createdBy?.name ?? '—'}</Info>
                <Info label="Start date">{formatDate(task.startDate)}</Info>
                <Info label="Due date">{formatDate(task.dueDate)}</Info>
                <Info label="Type">{task.type}</Info>
                <Info label="Module">{task.module ?? '—'}</Info>
                <Info label="Sprint">{task.sprint ?? '—'}</Info>
                <Info label="Milestone">{task.milestone?.name ?? '—'}</Info>
                <Info label="Estimated">{task.estimatedHours ? `${task.estimatedHours}h` : '—'}</Info>
                <Info label="Actual">{task.actualHours ? `${task.actualHours}h` : '—'}</Info>
                <Info label="Recurring">{task.recurrence !== 'NONE' ? task.recurrence : 'No'}</Info>
              </div>
              {task.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map((t: string) => <Badge key={t} className="bg-accent text-accent-foreground">#{t}</Badge>)}
                </div>
              )}
              <div>
                <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                  <span>Completion</span><span className="font-medium text-foreground">{task.completionPct}%</span>
                </div>
                <Progress value={task.completionPct} />
              </div>
              {isEmailOrTeams && task.sourceRef && (
                <div className="flex items-center gap-2 rounded-lg border border-dashed bg-muted/40 p-3 text-sm">
                  {task.source === 'EMAIL' ? <Mail className="h-4 w-4 text-muted-foreground" /> : <MessageSquare className="h-4 w-4 text-muted-foreground" />}
                  <span className="text-muted-foreground">
                    Linked to {task.source === 'EMAIL' ? 'Outlook email' : 'Teams conversation'}
                    {(task.sourceRef as any).sender && <> from <b>{(task.sourceRef as any).sender}</b></>}
                  </span>
                  <Link2 className="ml-auto h-4 w-4 text-muted-foreground" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">
                Checklist {task.checklist.length > 0 && <span className="text-muted-foreground">({doneChecklist}/{task.checklist.length})</span>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {task.checklist.length > 0 && (
                <Progress value={(doneChecklist / task.checklist.length) * 100} className="mb-3 h-1.5" />
              )}
              {task.checklist.map((item: any) => (
                <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 text-sm hover:bg-accent/40">
                  <input
                    type="checkbox" checked={item.done} className="accent-[hsl(var(--primary))]"
                    onChange={(e) => toggleItem(item.id, e.target.checked)}
                  />
                  <span className={cn(item.done && 'text-muted-foreground line-through')}>{item.title}</span>
                </label>
              ))}
              <div className="flex gap-2 pt-1">
                <Input
                  value={checklistTitle} placeholder="Add checklist item…"
                  onChange={(e) => setChecklistTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addChecklist()}
                />
                <Button variant="outline" size="icon" onClick={addChecklist}><Plus /></Button>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Comments ({task.comments.length})</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {task.comments.map((c: any) => (
                <div key={c.id} className="flex gap-3">
                  <Avatar name={c.author.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-semibold">{c.author.name}</span>{' '}
                      <span className="text-xs text-muted-foreground">{relativeTime(c.createdAt)}</span>
                    </p>
                    <p className="whitespace-pre-wrap text-sm">{c.body}</p>
                    <div className="mt-1 flex items-center gap-1">
                      {Object.entries((c.reactions as Record<string, string[]>) ?? {}).map(([emoji, ids]) => (
                        <button
                          key={emoji}
                          onClick={() => react(c.id, emoji)}
                          className={cn(
                            'rounded-full border px-1.5 py-0.5 text-xs transition-colors hover:bg-accent',
                            ids.includes(user?.id ?? '') && 'border-primary bg-accent',
                          )}
                        >
                          {emoji} {ids.length}
                        </button>
                      ))}
                      <button onClick={() => react(c.id, '👍')} className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent" title="React">
                        <SmilePlus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex gap-3">
                <Avatar name={user?.name} size="sm" />
                <div className="flex-1 space-y-2">
                  <Textarea
                    value={comment} onChange={(e) => setComment(e.target.value)}
                    placeholder="Write a comment… use @name to mention"
                    rows={2}
                  />
                  <Button size="sm" onClick={addComment} disabled={!comment.trim()}>
                    <MessageSquare /> Comment
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* History */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Activity & History</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {task.history.length === 0 && <p className="text-sm text-muted-foreground">No history yet.</p>}
              {task.history.map((h: any) => (
                <div key={h.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary/60" />
                  <div>
                    <p>
                      <span className="font-medium">{h.user?.name ?? 'System'}</span>{' '}
                      <span className="text-muted-foreground">{h.action.toLowerCase()}d this task</span>
                    </p>
                    {h.oldValue && h.newValue && (
                      <p className="text-xs text-muted-foreground">
                        {Object.keys(h.newValue).filter((k) => JSON.stringify((h.oldValue as any)[k]) !== JSON.stringify((h.newValue as any)[k]))
                          .map((k) => `${k}: ${(h.oldValue as any)[k] ?? '—'} → ${(h.newValue as any)[k] ?? '—'}`)
                          .join(' · ')}
                      </p>
                    )}
                    <p className="text-[11px] text-muted-foreground">{relativeTime(h.createdAt)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-4">
          {/* Attachments */}
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm">Attachments</CardTitle>
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Paperclip /> Upload
              </Button>
              <input
                ref={fileRef} type="file" hidden
                onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              />
            </CardHeader>
            <CardContent className="space-y-2">
              {task.attachments.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
              {task.attachments.map((a: any) => (
                <div key={a.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{a.originalName}</span>
                    <span className="block text-xs text-muted-foreground">
                      v{a.version} · {(a.size / 1024).toFixed(0)} KB · {a.uploadedBy.name}
                    </span>
                  </span>
                  <a href={a.url} download={a.originalName} className="rounded p-1 hover:bg-accent" title="Download">
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Time tracking */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Time Tracking</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-muted/50 p-2.5 text-sm">
                <span className="flex items-center gap-1.5 text-muted-foreground"><Timer className="h-4 w-4" /> Logged</span>
                <span className="font-semibold">{task.actualHours ?? 0}h {task.estimatedHours ? `/ ${task.estimatedHours}h est.` : ''}</span>
              </div>
              <div className="flex gap-2">
                <Input type="number" min="0" step="0.25" className="w-20" placeholder="hrs" value={hours} onChange={(e) => setHours(e.target.value)} />
                <Input placeholder="Note (optional)" value={timeNote} onChange={(e) => setTimeNote(e.target.value)} />
                <Button variant="outline" size="icon" onClick={logTime}><Plus /></Button>
              </div>
              <div className="space-y-1.5">
                {task.timeLogs.slice(0, 6).map((l: any) => (
                  <p key={l.id} className="text-xs text-muted-foreground">
                    <b className="text-foreground">{l.hours}h</b> · {l.user.name}{l.note ? ` — ${l.note}` : ''} · {relativeTime(l.startedAt)}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dependencies & related */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Dependencies & Related</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {task.parent && (
                <RelatedRow label="Parent" href={`/tasks/${task.parent.id}`} title={`TF-${task.parent.taskNumber} ${task.parent.title}`} status={task.parent.status} />
              )}
              {task.dependsOn.map((d: any) => (
                <RelatedRow key={d.id} label="Blocked by" href={`/tasks/${d.blocker.id}`} title={`TF-${d.blocker.taskNumber} ${d.blocker.title}`} status={d.blocker.status} />
              ))}
              {task.blocking.map((d: any) => (
                <RelatedRow key={d.id} label="Blocks" href={`/tasks/${d.task.id}`} title={`TF-${d.task.taskNumber} ${d.task.title}`} status={d.task.status} />
              ))}
              {task.subtasks.map((s: any) => (
                <RelatedRow key={s.id} label="Subtask" href={`/tasks/${s.id}`} title={`TF-${s.taskNumber} ${s.title}`} status={s.status} />
              ))}
              {!task.parent && task.dependsOn.length === 0 && task.blocking.length === 0 && task.subtasks.length === 0 && (
                <p className="text-muted-foreground">No linked tasks.</p>
              )}
            </CardContent>
          </Card>

          {/* Approvals */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Approval History</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {!task.approvalRequired && task.approvals.length === 0 && (
                <p className="text-sm text-muted-foreground">Approval not required.</p>
              )}
              {task.approvalRequired && task.approvals.length === 0 && (
                <p className="text-sm text-muted-foreground">Waiting for approval after completion.</p>
              )}
              {task.approvals.map((a: any) => (
                <div key={a.id} className="flex items-start gap-2 text-sm">
                  {a.approved
                    ? <ThumbsUp className="mt-0.5 h-4 w-4 text-emerald-500" />
                    : <XCircle className="mt-0.5 h-4 w-4 text-red-500" />}
                  <div>
                    <p><b>{a.approver.name}</b> {a.approved ? 'approved' : 'rejected'}</p>
                    {a.note && <p className="text-xs text-muted-foreground">{a.note}</p>}
                    <p className="text-[11px] text-muted-foreground">{relativeTime(a.createdAt)}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <TaskFormDialog open={editOpen} onOpenChange={setEditOpen} onSaved={load} task={task} />
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 font-medium">{children}</div>
    </div>
  );
}

function RelatedRow({ label, href, title, status }: { label: string; href: string; title: string; status: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 rounded-md border p-2 transition-colors hover:bg-accent/50">
      <Badge className="shrink-0 bg-secondary text-secondary-foreground">{label}</Badge>
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <Badge className={cn('shrink-0', STATUS_COLORS[status])}>{STATUS_LABELS[status]}</Badge>
    </Link>
  );
}
