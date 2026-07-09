'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Paperclip,
  Plus,
  Send,
  Trash2,
  History,
  Mail,
  MessagesSquare,
} from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate, formatDateTime, cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/shared/status-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { toast } from '@/components/ui/toast-store';
import type { Employee, Task } from '@/lib/types';

const STATUS_OPTIONS = ['NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'CLOSED', 'REJECTED', 'CANCELLED'];
const PRIORITY_OPTIONS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [checklistTitle, setChecklistTitle] = useState('');
  const [timeHours, setTimeHours] = useState('');

  const { data: task, isLoading } = useQuery<Task & Record<string, any>>({
    queryKey: ['task', id],
    queryFn: async () => (await api.get(`/tasks/${id}`)).data,
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ['employees'],
    queryFn: async () => (await api.get('/users')).data,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['task', id] });
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const updateMutation = useMutation({
    mutationFn: async (patch: Record<string, unknown>) => api.patch(`/tasks/${id}`, patch),
    onSuccess: invalidate,
    onError: (err) => toast({ title: 'Update failed', description: getApiErrorMessage(err), variant: 'destructive' }),
  });

  const commentMutation = useMutation({
    mutationFn: async () => api.post(`/tasks/${id}/comments`, { body: comment }),
    onSuccess: () => {
      setComment('');
      invalidate();
    },
  });

  const checklistAddMutation = useMutation({
    mutationFn: async () => api.post(`/tasks/${id}/checklist`, { title: checklistTitle }),
    onSuccess: () => {
      setChecklistTitle('');
      invalidate();
    },
  });

  const checklistToggleMutation = useMutation({
    mutationFn: async ({ itemId, isDone }: { itemId: string; isDone: boolean }) =>
      api.patch(`/tasks/${id}/checklist/${itemId}`, { isDone }),
    onSuccess: invalidate,
  });

  const approvalMutation = useMutation({
    mutationFn: async (decision: 'approve' | 'reject') => api.post(`/tasks/${id}/approval`, { decision }),
    onSuccess: () => {
      toast({ title: 'Task decision recorded', variant: 'success' });
      invalidate();
    },
  });

  const timeLogMutation = useMutation({
    mutationFn: async () => api.post(`/tasks/${id}/time-logs`, { hours: Number(timeHours) }),
    onSuccess: () => {
      setTimeHours('');
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => api.delete(`/tasks/${id}`),
    onSuccess: () => {
      toast({ title: 'Task archived', variant: 'success' });
      router.push('/tasks');
    },
    onError: (err) => toast({ title: 'Could not delete task', description: getApiErrorMessage(err), variant: 'destructive' }),
  });

  if (isLoading || !task) {
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-96 lg:col-span-2" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const canEdit = user && ['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD'].includes(user.role);
  const canApprove = user && ['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD'].includes(user.role) && task.approvalRequired;
  const doneChecklist = task.checklistItems?.filter((i: any) => i.isDone).length ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-mono">{task.taskNumber}</span>
          {task.project && <span>· {task.project.name}</span>}
          {task.source && (
            <Badge variant="info" className="ml-1">
              {task.source.replace('_', ' ')}
            </Badge>
          )}
        </div>
        {user?.role !== 'EMPLOYEE' && (
          <Button variant="outline" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate()}>
            <Trash2 className="h-3.5 w-3.5" /> Archive
          </Button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardContent className="space-y-3 p-5">
              <h1 className="text-xl font-bold">{task.title}</h1>
              {task.description && <p className="whitespace-pre-wrap text-sm text-muted-foreground">{task.description}</p>}
              {task.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Checklist */}
          <Card>
            <CardContent className="space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Checklist ({doneChecklist}/{task.checklistItems?.length ?? 0})
                </h2>
              </div>
              {task.checklistItems && task.checklistItems.length > 0 && (
                <Progress value={task.checklistItems.length ? (doneChecklist / task.checklistItems.length) * 100 : 0} />
              )}
              <div className="space-y-1.5">
                {task.checklistItems?.map((item: any) => (
                  <label key={item.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-accent">
                    <Checkbox
                      checked={item.isDone}
                      onCheckedChange={(checked) => checklistToggleMutation.mutate({ itemId: item.id, isDone: checked === true })}
                    />
                    <span className={cn(item.isDone && 'text-muted-foreground line-through')}>{item.title}</span>
                  </label>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (checklistTitle.trim()) checklistAddMutation.mutate();
                }}
                className="flex gap-2"
              >
                <Input value={checklistTitle} onChange={(e) => setChecklistTitle(e.target.value)} placeholder="Add checklist item…" />
                <Button type="submit" size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Time tracking */}
          <Card>
            <CardContent className="space-y-3 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4" /> Time Tracking
              </h2>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>Estimated: {task.estimatedHours ?? '—'}h</span>
                <span>Actual: {task.actualHours ?? 0}h</span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (timeHours) timeLogMutation.mutate();
                }}
                className="flex gap-2"
              >
                <Input type="number" min={0} step={0.5} value={timeHours} onChange={(e) => setTimeHours(e.target.value)} placeholder="Log hours…" className="w-32" />
                <Button type="submit" size="sm" variant="outline">
                  Log Time
                </Button>
              </form>
              {task.timeLogs?.length > 0 && (
                <div className="space-y-1 text-xs text-muted-foreground">
                  {task.timeLogs.map((tl: any) => (
                    <div key={tl.id} className="flex justify-between border-b border-border/50 py-1">
                      <span>{tl.user?.name}</span>
                      <span>{tl.hours}h · {formatDate(tl.loggedDate)}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Linked emails / teams messages */}
          {(task.linkedEmails?.length > 0 || task.linkedMessages?.length > 0) && (
            <Card>
              <CardContent className="space-y-3 p-5">
                <h2 className="text-sm font-semibold">Linked Communications</h2>
                {task.linkedEmails?.map((email: any) => (
                  <div key={email.id} className="flex items-start gap-2 rounded-lg border border-border/60 p-2 text-sm">
                    <Mail className="mt-0.5 h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{email.subject}</p>
                      <p className="text-xs text-muted-foreground">From {email.sender} · {formatDateTime(email.receivedAt)}</p>
                    </div>
                  </div>
                ))}
                {task.linkedMessages?.map((msg: any) => (
                  <div key={msg.id} className="flex items-start gap-2 rounded-lg border border-border/60 p-2 text-sm">
                    <MessagesSquare className="mt-0.5 h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">#{msg.channel} · {msg.sender}</p>
                      <p className="text-xs text-muted-foreground">{msg.message}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Comments */}
          <Card>
            <CardContent className="space-y-3 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <MessageSquare className="h-4 w-4" /> Comments ({task.comments?.length ?? 0})
              </h2>
              <div className="space-y-3">
                {task.comments?.map((c: any) => (
                  <div key={c.id} className="flex gap-2.5">
                    <UserAvatar name={c.author.name} imageUrl={c.author.profilePictureUrl} />
                    <div className="flex-1 rounded-lg bg-muted/50 p-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold">{c.author.name}</p>
                        <p className="text-[11px] text-muted-foreground">{formatDateTime(c.createdAt)}</p>
                      </div>
                      <p className="mt-0.5 whitespace-pre-wrap text-sm">{c.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (comment.trim()) commentMutation.mutate();
                }}
                className="flex gap-2"
              >
                <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" rows={2} />
                <Button type="submit" size="icon" disabled={!comment.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Activity */}
          <Card>
            <CardContent className="space-y-2 p-5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <History className="h-4 w-4" /> Activity Timeline
              </h2>
              <div className="space-y-2 text-sm">
                {task.activities?.map((a: any) => (
                  <div key={a.id} className="flex items-center justify-between border-b border-border/50 py-1.5 text-xs last:border-none">
                    <span>
                      <span className="font-medium">{a.user?.name ?? 'System'}</span> {describe(a.action)}
                    </span>
                    <span className="text-muted-foreground">{formatDateTime(a.createdAt)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Status</p>
                <Select value={task.status} onValueChange={(v) => updateMutation.mutate({ status: v })} disabled={!canEdit && user?.role === 'EMPLOYEE' && task.assigneeId !== user?.id}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Priority</p>
                <Select value={task.priority} onValueChange={(v) => updateMutation.mutate({ priority: v })} disabled={!canEdit}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITY_OPTIONS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Assignee</p>
                <Select value={task.assigneeId ?? ''} onValueChange={(v) => updateMutation.mutate({ assigneeId: v })} disabled={!canEdit}>
                  <SelectTrigger>
                    <SelectValue placeholder="Unassigned" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees?.map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground">Completion</p>
                <div className="flex items-center gap-2">
                  <Progress value={task.completionPercent} className="flex-1" />
                  <span className="text-xs font-medium">{task.completionPercent}%</span>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-y-2 text-xs">
                <dt className="text-muted-foreground">Reporter</dt>
                <dd>{task.reporter?.name ?? '—'}</dd>
                <dt className="text-muted-foreground">Created by</dt>
                <dd>{task.createdBy?.name ?? '—'}</dd>
                <dt className="text-muted-foreground">Start date</dt>
                <dd>{formatDate(task.startDate)}</dd>
                <dt className="text-muted-foreground">Due date</dt>
                <dd>{formatDate(task.dueDate)}</dd>
                <dt className="text-muted-foreground">Entity</dt>
                <dd>{task.entity?.name ?? '—'}</dd>
                <dt className="text-muted-foreground">Task Type</dt>
                <dd>{task.taskType}</dd>
              </dl>

              {task.approvalRequired && (
                <div className="rounded-lg border border-warning/30 bg-warning/10 p-3">
                  <p className="text-xs font-semibold text-warning">Approval required</p>
                  {task.approvedById ? (
                    <p className="mt-1 text-xs text-muted-foreground">Approved by {task.approvedBy?.name}</p>
                  ) : (
                    canApprove && (
                      <div className="mt-2 flex gap-2">
                        <Button size="sm" onClick={() => approvalMutation.mutate('approve')}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" className="text-destructive" onClick={() => approvalMutation.mutate('reject')}>
                          Reject
                        </Button>
                      </div>
                    )
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {task.dependsOn?.length > 0 && (
            <Card>
              <CardContent className="space-y-2 p-5">
                <p className="text-xs font-semibold text-muted-foreground">Dependencies</p>
                {task.dependsOn.map((dep: any) => (
                  <div key={dep.id} className="flex items-center justify-between text-sm">
                    <span>{dep.dependsOnTask.title}</span>
                    <StatusBadge status={dep.dependsOnTask.status} />
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {(task.subtasks?.length > 0 || task.parentTask) && (
            <Card>
              <CardContent className="space-y-2 p-5">
                {task.parentTask && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Parent Task</p>
                    <p className="text-sm">{task.parentTask.title}</p>
                  </div>
                )}
                {task.subtasks?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">Subtasks</p>
                    {task.subtasks.map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between py-1 text-sm">
                        <span>{s.title}</span>
                        <StatusBadge status={s.status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {(task._count?.attachments ?? 0) > 0 && (
            <Card>
              <CardContent className="space-y-2 p-5">
                <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Paperclip className="h-3.5 w-3.5" /> Attachments
                </p>
                {task.attachments?.map((att: any) => (
                  <a key={att.id} href={att.fileUrl} target="_blank" rel="noreferrer" className="block truncate text-sm text-primary hover:underline">
                    {att.fileName}
                  </a>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function describe(action: string) {
  const map: Record<string, string> = {
    created: 'created this task',
    status_changed: 'changed the status',
    assignee_changed: 'changed the assignee',
    comment_added: 'added a comment',
    approved: 'approved this task',
    rejected: 'rejected this task',
  };
  return map[action] ?? action;
}
