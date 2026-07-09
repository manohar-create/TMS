'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, EmptyState, Field, Modal } from '@/components/ui';
import { api } from '@/lib/api';
import { statusColor } from '@/lib/utils';

export default function EntitiesPage() {
  const [entities, setEntities] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    code: '',
    projectId: '',
    country: '',
    timezone: 'UTC',
    currency: 'USD',
    language: 'en',
    description: '',
  });

  async function load() {
    const [e, p] = await Promise.all([api('/entities'), api('/projects')]);
    setEntities(e);
    setProjects(p);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/entities', { method: 'POST', json: form });
      setOpen(false);
      setForm({
        name: '',
        code: '',
        projectId: '',
        country: '',
        timezone: 'UTC',
        currency: 'USD',
        language: 'en',
        description: '',
      });
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Entities</h1>
            <p className="mt-2 muted">Country and business-unit rollouts under each project.</p>
          </div>
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> New Entity
          </button>
        </div>

        {error && !open ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div>
        ) : null}

        {!entities.length ? (
          <EmptyState title="No entities yet" description="Add Singapore, India, Australia, and more under a project." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {entities.map((entity) => (
              <div key={entity.id} className="surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-2xl">{entity.name}</h3>
                    <p className="mt-1 text-sm muted">
                      {entity.code} · {entity.project?.name}
                    </p>
                  </div>
                  <Badge className={statusColor(entity.status)}>{entity.status}</Badge>
                </div>
                <div className="mt-4 space-y-1 text-sm muted">
                  <p>{entity.country || 'No country'}</p>
                  <p>
                    {entity.timezone} · {entity.currency} · {entity.language}
                  </p>
                  <p>{entity._count?.tasks || 0} tasks</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Entity">
        <form className="space-y-4" onSubmit={onCreate}>
          <Field label="Entity Name">
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Entity Code">
            <input className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </Field>
          <Field label="Project">
            <select className="input" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} required>
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Country">
            <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Timezone">
              <input className="input" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
            </Field>
            <Field label="Currency">
              <input className="input" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
            </Field>
            <Field label="Language">
              <input className="input" value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className="input min-h-24" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          {error ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
          <button className="btn-primary">Create Entity</button>
        </form>
      </Modal>
    </AppShell>
  );
}
