'use client';

import { FormEvent, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { EmptyState, Field, Modal } from '@/components/ui';
import { api } from '@/lib/api';

export default function TeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    color: '#2563EB',
    managerId: '',
    memberIds: [] as string[],
  });

  async function load() {
    const [t, u] = await Promise.all([api('/teams'), api('/users').catch(() => [])]);
    setTeams(t);
    setUsers(u);
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/teams', {
        method: 'POST',
        json: {
          ...form,
          managerId: form.managerId || undefined,
        },
      });
      setOpen(false);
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
            <h1 className="page-title">Teams</h1>
            <p className="mt-2 muted">Team tasks are visible to every member for shared delivery work.</p>
          </div>
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> New Team
          </button>
        </div>

        {!teams.length ? (
          <EmptyState title="No teams yet" />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {teams.map((team) => (
              <div key={team.id} className="surface p-5">
                <div className="flex items-center gap-3">
                  <span className="h-4 w-4 rounded-full" style={{ background: team.color }} />
                  <h3 className="font-display text-2xl">{team.name}</h3>
                </div>
                <p className="mt-2 text-sm muted">{team.description || 'No description'}</p>
                <p className="mt-4 text-sm">Manager: {team.manager?.name || '—'}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {team.members?.map((m: any) => (
                    <span key={m.id} className="chip">{m.user.name}</span>
                  ))}
                </div>
                <p className="mt-4 text-xs muted">
                  {team._count?.members || 0} members · {team._count?.tasks || 0} tasks
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Team">
        <form className="space-y-4" onSubmit={onCreate}>
          <Field label="Team Name">
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Field>
          <Field label="Description">
            <textarea className="input min-h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Field label="Manager">
            <select className="input" value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })}>
              <option value="">Select manager</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
          <Field label="Color">
            <input className="input" type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
          </Field>
          <Field label="Members">
            <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-[var(--line)] p-3">
              {users.map((u) => (
                <label key={u.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.memberIds.includes(u.id)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        memberIds: e.target.checked
                          ? [...prev.memberIds, u.id]
                          : prev.memberIds.filter((id) => id !== u.id),
                      }))
                    }
                  />
                  {u.name}
                </label>
              ))}
            </div>
          </Field>
          {error ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
          <button className="btn-primary">Create Team</button>
        </form>
      </Modal>
    </AppShell>
  );
}
