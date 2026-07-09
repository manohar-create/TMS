'use client';

import { FormEvent, Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, EmptyState, Field, Modal } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, statusColor } from '@/lib/utils';

const views = [
  { key: '', label: 'All Tasks' },
  { key: 'my', label: 'My Tasks' },
  { key: 'today', label: "Today's" },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'waiting', label: 'Waiting' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'archived', label: 'Archived' },
];

function TasksPageInner() {
  const searchParams = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const [view, setView] = useState('my');
  const [mode, setMode] = useState<'list' | 'kanban'>('list');
  const [tasks, setTasks] = useState<any[]>([]);
  const [kanban, setKanban] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: projectId || '',
    assigneeId: '',
    teamId: '',
    isTeamTask: false,
    priority: 'MEDIUM',
    status: 'NEW',
    dueDate: '',
    estimatedHours: '',
  });

  async function load() {
    if (mode === 'kanban') {
      const data = await api(`/tasks/kanban${projectId ? `?projectId=${projectId}` : ''}`);
      setKanban(data);
    } else {
      const qs = new URLSearchParams();
      if (view) qs.set('view', view);
      if (projectId) qs.set('projectId', projectId);
      if (view === 'archived') qs.set('archived', 'true');
      const data = await api(`/tasks?${qs.toString()}`);
      setTasks(data);
    }
  }

  useEffect(() => {
    Promise.all([
      load(),
      api('/projects').then(setProjects).catch(() => []),
      api('/users').then(setUsers).catch(() => []),
      api('/teams').then(setTeams).catch(() => []),
    ]).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, mode, projectId]);

  const columns = useMemo(() => kanban, [kanban]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/tasks', {
        method: 'POST',
        json: {
          ...form,
          estimatedHours: form.estimatedHours ? Number(form.estimatedHours) : undefined,
          projectId: form.projectId || undefined,
          assigneeId: form.assigneeId || undefined,
          teamId: form.teamId || undefined,
          dueDate: form.dueDate || undefined,
        },
      });
      setOpen(false);
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Tasks</h1>
            <p className="mt-2 muted">List, kanban, and personal queues in one place.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={`btn-ghost ${mode === 'list' ? 'bg-[var(--brand-soft)]' : ''}`} onClick={() => setMode('list')}>
              List
            </button>
            <button className={`btn-ghost ${mode === 'kanban' ? 'bg-[var(--brand-soft)]' : ''}`} onClick={() => setMode('kanban')}>
              Kanban
            </button>
            <button className="btn-primary" onClick={() => setOpen(true)}>
              <Plus size={16} /> Create Task
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {views.map((v) => (
            <button
              key={v.key || 'all'}
              className={`btn-ghost ${view === v.key ? 'bg-[var(--brand-soft)] text-[var(--brand)]' : ''}`}
              onClick={() => {
                setMode('list');
                setView(v.key);
              }}
            >
              {v.label}
            </button>
          ))}
        </div>

        {error && !open ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div>
        ) : null}

        {mode === 'list' ? (
          !tasks.length ? (
            <EmptyState title="No tasks in this view" />
          ) : (
            <div className="surface overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--line)] text-xs uppercase tracking-wide muted">
                  <tr>
                    <th className="px-4 py-3">Task</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => (
                    <tr key={t.id} className="border-b border-[var(--line)] last:border-0 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <Link href={`/tasks/${t.id}`} className="font-medium hover:text-[var(--brand)]">
                          {t.taskNumber} · {t.title}
                        </Link>
                        {t.isTeamTask ? <span className="ml-2 chip">Team</span> : null}
                      </td>
                      <td className="px-4 py-3 muted">{t.project?.name || '—'}</td>
                      <td className="px-4 py-3">{t.assignee?.name || 'Unassigned'}</td>
                      <td className="px-4 py-3">
                        <Badge className={statusColor(t.priority)}>{t.priority}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={statusColor(t.status)}>{t.status}</Badge>
                      </td>
                      <td className="px-4 py-3 muted">{formatDate(t.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {columns.map((col) => (
              <div key={col.status} className="surface min-w-[260px] flex-1 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{col.status.replace('_', ' ')}</h3>
                  <span className="chip">{col.tasks.length}</span>
                </div>
                <div className="space-y-3">
                  {col.tasks.map((t: any) => (
                    <Link
                      key={t.id}
                      href={`/tasks/${t.id}`}
                      className="block rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 transition hover:-translate-y-0.5"
                    >
                      <p className="text-xs muted">{t.taskNumber}</p>
                      <p className="mt-1 text-sm font-medium">{t.title}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge className={statusColor(t.priority)}>{t.priority}</Badge>
                        <span className="text-xs muted">{t.assignee?.name?.split(' ')[0] || '—'}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Task" wide>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onCreate}>
          <div className="md:col-span-2">
            <Field label="Title">
              <input
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Description">
              <textarea
                className="input min-h-24"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Project">
            <select
              className="input"
              value={form.projectId}
              onChange={(e) => setForm({ ...form, projectId: e.target.value })}
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Assignee">
            <select
              className="input"
              value={form.assigneeId}
              onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Priority">
            <select
              className="input"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              className="input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {['NEW', 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING', 'BLOCKED', 'COMPLETED'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Due Date">
            <input
              className="input"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            />
          </Field>
          <Field label="Estimated Hours">
            <input
              className="input"
              type="number"
              value={form.estimatedHours}
              onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })}
            />
          </Field>
          <Field label="Team">
            <select
              className="input"
              value={form.teamId}
              onChange={(e) => setForm({ ...form, teamId: e.target.value })}
            >
              <option value="">None</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              checked={form.isTeamTask}
              onChange={(e) => setForm({ ...form, isTeamTask: e.target.checked })}
            />
            Team task (visible to all members)
          </label>
          {error ? (
            <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 md:col-span-2">
              {error}
            </div>
          ) : null}
          <div className="md:col-span-2">
            <button className="btn-primary">Create Task</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default function TasksPage() {
  return (
    <AppShell>
      <Suspense fallback={<p className="muted">Loading tasks…</p>}>
        <TasksPageInner />
      </Suspense>
    </AppShell>
  );
}
