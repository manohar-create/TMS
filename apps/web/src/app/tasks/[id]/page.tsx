'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, Field, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, formatDateTime, statusColor } from '@/lib/utils';

export default function TaskDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [task, setTask] = useState<any>(null);
  const [comment, setComment] = useState('');
  const [checklist, setChecklist] = useState('');
  const [hours, setHours] = useState('1');
  const [error, setError] = useState('');

  async function load() {
    const data = await api(`/tasks/${id}`);
    setTask(data);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [id]);

  async function updateStatus(status: string) {
    await api(`/tasks/${id}`, { method: 'PATCH', json: { status } });
    await load();
  }

  async function addComment(e: FormEvent) {
    e.preventDefault();
    await api(`/tasks/${id}/comments`, { method: 'POST', json: { content: comment } });
    setComment('');
    await load();
  }

  async function addChecklist(e: FormEvent) {
    e.preventDefault();
    await api(`/tasks/${id}/checklist`, { method: 'POST', json: { title: checklist } });
    setChecklist('');
    await load();
  }

  async function toggleItem(itemId: string) {
    await api(`/tasks/${id}/checklist/${itemId}`, { method: 'PATCH' });
    await load();
  }

  async function addTime(e: FormEvent) {
    e.preventDefault();
    await api(`/tasks/${id}/time`, { method: 'POST', json: { hours: Number(hours) } });
    await load();
  }

  if (!task && !error) {
    return (
      <AppShell>
        <p className="muted">Loading task…</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
      {task ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm muted">{task.taskNumber}</p>
              <h1 className="page-title mt-1">{task.title}</h1>
              <p className="mt-2 muted">
                {task.project?.name || 'No project'} · {task.entity?.name || 'No entity'} · Source{' '}
                {task.source}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className={statusColor(task.priority)}>{task.priority}</Badge>
              <Badge className={statusColor(task.status)}>{task.status}</Badge>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
            <div className="space-y-4">
              <Card>
                <h3 className="font-display text-xl">Task Information</h3>
                <p className="mt-3 text-sm leading-relaxed muted">
                  {task.description || 'No description provided.'}
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
                  <div><span className="muted">Assignee</span><p>{task.assignee?.name || 'Unassigned'}</p></div>
                  <div><span className="muted">Reporter</span><p>{task.reporter?.name || '—'}</p></div>
                  <div><span className="muted">Start</span><p>{formatDate(task.startDate)}</p></div>
                  <div><span className="muted">Due</span><p>{formatDate(task.dueDate)}</p></div>
                  <div><span className="muted">Estimated</span><p>{task.estimatedHours || 0}h</p></div>
                  <div><span className="muted">Actual</span><p>{task.actualHours || 0}h</p></div>
                </div>
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Completion</span>
                    <span>{task.completionPercent}%</span>
                  </div>
                  <ProgressBar value={task.completionPercent} />
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {['IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED', 'CLOSED'].map((s) => (
                    <button key={s} className="btn-ghost" onClick={() => updateStatus(s)}>
                      Mark {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Comments</h3>
                <div className="mt-4 space-y-3">
                  {task.comments?.map((c: any) => (
                    <div key={c.id} className="rounded-xl border border-[var(--line)] p-3">
                      <p className="text-sm font-medium">{c.author?.name}</p>
                      <p className="mt-1 text-sm">{c.content}</p>
                      <p className="mt-2 text-xs muted">{formatDateTime(c.createdAt)}</p>
                    </div>
                  ))}
                </div>
                <form className="mt-4 flex gap-2" onSubmit={addComment}>
                  <input
                    className="input"
                    placeholder="Write a comment…"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                  <button className="btn-primary">Post</button>
                </form>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Checklist</h3>
                <div className="mt-4 space-y-2">
                  {task.checklistItems?.map((item: any) => (
                    <label key={item.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => toggleItem(item.id)}
                      />
                      <span className={item.completed ? 'line-through muted' : ''}>{item.title}</span>
                    </label>
                  ))}
                </div>
                <form className="mt-4 flex gap-2" onSubmit={addChecklist}>
                  <input
                    className="input"
                    placeholder="Add checklist item"
                    value={checklist}
                    onChange={(e) => setChecklist(e.target.value)}
                    required
                  />
                  <button className="btn-primary">Add</button>
                </form>
              </Card>
            </div>

            <div className="space-y-4">
              <Card>
                <h3 className="font-display text-xl">Activity Timeline</h3>
                <div className="mt-4 space-y-3">
                  {task.activities?.map((a: any) => (
                    <div key={a.id} className="border-l-2 border-[var(--brand)] pl-3">
                      <p className="text-sm">{a.message}</p>
                      <p className="text-xs muted">{formatDateTime(a.createdAt)}</p>
                    </div>
                  ))}
                  {!task.activities?.length ? <p className="text-sm muted">No activity yet</p> : null}
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">History</h3>
                <div className="mt-4 space-y-2 text-sm">
                  {task.history?.map((h: any) => (
                    <div key={h.id} className="rounded-lg bg-black/5 px-3 py-2 dark:bg-white/5">
                      <span className="font-medium">{h.field}</span>: {h.oldValue || '—'} → {h.newValue || '—'}
                    </div>
                  ))}
                  {!task.history?.length ? <p className="muted">No changes recorded</p> : null}
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Time Tracking</h3>
                <form className="mt-4 space-y-3" onSubmit={addTime}>
                  <Field label="Hours">
                    <input
                      className="input"
                      type="number"
                      step="0.25"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                    />
                  </Field>
                  <button className="btn-primary w-full">Log time</button>
                </form>
                <div className="mt-4 space-y-2 text-sm">
                  {task.timeEntries?.map((t: any) => (
                    <div key={t.id} className="flex justify-between">
                      <span>{t.user?.name}</span>
                      <span className="muted">{t.hours}h</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <h3 className="font-display text-xl">Related</h3>
                <div className="mt-4 space-y-2 text-sm">
                  {task.subtasks?.map((s: any) => (
                    <div key={s.id} className="rounded-lg border border-[var(--line)] px-3 py-2">
                      {s.title}
                    </div>
                  ))}
                  {task.linkedEmailId ? <p className="muted">Linked email: {task.linkedEmailId}</p> : null}
                  {task.linkedTeamsMsgId ? <p className="muted">Linked Teams: {task.linkedTeamsMsgId}</p> : null}
                  {!task.subtasks?.length && !task.linkedEmailId && !task.linkedTeamsMsgId ? (
                    <p className="muted">No linked items</p>
                  ) : null}
                </div>
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </AppShell>
  );
}
