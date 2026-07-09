'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, EmptyState, Field, Modal, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, statusColor } from '@/lib/utils';

const emptyForm = {
  name: '',
  code: '',
  customerName: '',
  client: '',
  country: '',
  state: '',
  city: '',
  startDate: '',
  endDate: '',
  type: 'Implementation',
  priority: 'MEDIUM',
  status: 'PLANNING',
  budget: '',
  currency: 'USD',
  description: '',
  color: '#0F766E',
  modulesIncluded: '',
  departments: '',
  tags: '',
  notes: '',
  autoGenerateTasks: true,
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [managerId, setManagerId] = useState('');
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    const [p, u] = await Promise.all([api('/projects'), api('/users').catch(() => [])]);
    setProjects(p);
    setUsers(u);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api('/projects', {
        method: 'POST',
        json: {
          ...form,
          budget: form.budget ? Number(form.budget) : undefined,
          managerId: managerId || undefined,
          memberIds,
          modulesIncluded: form.modulesIncluded
            ? form.modulesIncluded.split(',').map((s) => s.trim())
            : [],
          departments: form.departments
            ? form.departments.split(',').map((s) => s.trim())
            : [],
          tags: form.tags ? form.tags.split(',').map((s) => s.trim()) : [],
          startDate: form.startDate || undefined,
          endDate: form.endDate || undefined,
        },
      });
      setOpen(false);
      setForm(emptyForm);
      setMemberIds([]);
      await load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Projects</h1>
            <p className="mt-2 muted">Create and manage unlimited implementation programs.</p>
          </div>
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> New Project
          </button>
        </div>

        {error && !open ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div>
        ) : null}

        {!projects.length ? (
          <EmptyState
            title="No projects yet"
            description="Create your first project to auto-generate implementation tasks."
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="surface block p-5 transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ background: p.color || '#0F766E' }}
                      />
                      <h3 className="font-display text-2xl">{p.name}</h3>
                    </div>
                    <p className="mt-1 text-sm muted">
                      {p.code} · {p.client || p.customerName || 'No client'} · {p.country || '—'}
                    </p>
                  </div>
                  <Badge className={statusColor(p.status)}>{p.status}</Badge>
                </div>
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="muted">{p.progress}%</span>
                  </div>
                  <ProgressBar value={p.progress} />
                </div>
                <div className="mt-4 flex flex-wrap gap-3 text-xs muted">
                  <span>{p._count?.tasks || 0} tasks</span>
                  <span>{p._count?.entities || 0} entities</span>
                  <span>{p._count?.members || 0} members</span>
                  <span>
                    {formatDate(p.startDate)} → {formatDate(p.endDate)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Project" wide>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onCreate}>
          {[
            ['name', 'Project Name'],
            ['code', 'Project Code'],
            ['customerName', 'Customer Name'],
            ['client', 'Client'],
            ['country', 'Country'],
            ['state', 'State'],
            ['city', 'City'],
            ['type', 'Project Type'],
            ['currency', 'Currency'],
            ['budget', 'Budget'],
            ['color', 'Color'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                className="input"
                type={key === 'budget' ? 'number' : key === 'color' ? 'color' : 'text'}
                value={(form as any)[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                required={key === 'name' || key === 'code'}
              />
            </Field>
          ))}
          <Field label="Start Date">
            <input
              className="input"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </Field>
          <Field label="End Date">
            <input
              className="input"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </Field>
          <Field label="Status">
            <select
              className="input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {['PLANNING', 'ACTIVE', 'ON_HOLD', 'DELAYED', 'COMPLETED', 'CANCELLED'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Priority">
            <select
              className="input"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Project Manager">
            <select className="input" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
              <option value="">Select manager</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Modules Included (comma separated)">
            <input
              className="input"
              value={form.modulesIncluded}
              onChange={(e) => setForm({ ...form, modulesIncluded: e.target.value })}
            />
          </Field>
          <Field label="Departments (comma separated)">
            <input
              className="input"
              value={form.departments}
              onChange={(e) => setForm({ ...form, departments: e.target.value })}
            />
          </Field>
          <Field label="Tags (comma separated)">
            <input
              className="input"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Description">
              <textarea
                className="input min-h-24"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Employee Visibility">
              <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-[var(--line)] p-3">
                {users.map((u) => (
                  <label key={u.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={memberIds.includes(u.id)}
                      onChange={(e) =>
                        setMemberIds((prev) =>
                          e.target.checked ? [...prev, u.id] : prev.filter((id) => id !== u.id),
                        )
                      }
                    />
                    {u.name}
                  </label>
                ))}
              </div>
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input
              type="checkbox"
              checked={form.autoGenerateTasks}
              onChange={(e) => setForm({ ...form, autoGenerateTasks: e.target.checked })}
            />
            Auto-generate implementation tasks
          </label>
          {error ? (
            <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 md:col-span-2">
              {error}
            </div>
          ) : null}
          <div className="md:col-span-2">
            <button className="btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
