'use client';

import { FormEvent, useEffect, useState } from 'react';
import { MailPlus, UserPlus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { Badge, Field, Modal } from '@/components/ui';
import { api } from '@/lib/api';
import { statusColor } from '@/lib/utils';

export default function EmployeesPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [openCreate, setOpenCreate] = useState(false);
  const [openInvite, setOpenInvite] = useState(false);
  const [inviteResult, setInviteResult] = useState('');
  const [error, setError] = useState('');
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    role: 'EMPLOYEE',
    department: '',
    designation: '',
    country: '',
    employeeId: '',
  });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'EMPLOYEE' });

  async function load() {
    setUsers(await api('/users'));
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/users', { method: 'POST', json: createForm });
      setOpenCreate(false);
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function onInvite(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const res = await api('/users/invite', { method: 'POST', json: inviteForm });
      setInviteResult(res.inviteUrl);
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
            <h1 className="page-title">Employees</h1>
            <p className="mt-2 muted">Invite teammates and assign roles across the delivery org.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setOpenInvite(true)}>
              <MailPlus size={16} /> Invite
            </button>
            <button className="btn-primary" onClick={() => setOpenCreate(true)}>
              <UserPlus size={16} /> Add Employee
            </button>
          </div>
        </div>

        {error && !openCreate && !openInvite ? (
          <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div>
        ) : null}

        <div className="surface overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] text-xs uppercase tracking-wide muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Employee ID</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 muted">{u.employeeId || '—'}</td>
                  <td className="px-4 py-3">{u.department || '—'}</td>
                  <td className="px-4 py-3"><Badge className="chip">{u.role}</Badge></td>
                  <td className="px-4 py-3 muted">{u.country || '—'}</td>
                  <td className="px-4 py-3"><Badge className={statusColor(u.status)}>{u.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Add Employee">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onCreate}>
          {Object.entries({
            name: 'Name',
            email: 'Email',
            employeeId: 'Employee ID',
            department: 'Department',
            designation: 'Designation',
            country: 'Country',
          }).map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                className="input"
                type={key === 'email' ? 'email' : 'text'}
                value={(createForm as any)[key]}
                onChange={(e) => setCreateForm({ ...createForm, [key]: e.target.value })}
                required={key === 'name' || key === 'email'}
              />
            </Field>
          ))}
          <Field label="Role">
            <select className="input" value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}>
              {['SUPER_ADMIN', 'MANAGER', 'TEAM_LEAD', 'EMPLOYEE'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          {error ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700 md:col-span-2">{error}</div> : null}
          <div className="md:col-span-2"><button className="btn-primary">Create</button></div>
        </form>
      </Modal>

      <Modal open={openInvite} onClose={() => setOpenInvite(false)} title="Invite Employee">
        <form className="space-y-4" onSubmit={onInvite}>
          <Field label="Email">
            <input className="input" type="email" value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} required />
          </Field>
          <Field label="Role">
            <select className="input" value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}>
              {['MANAGER', 'TEAM_LEAD', 'EMPLOYEE'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          {inviteResult ? (
            <div className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700">
              Invitation created. Share link: <code>{inviteResult}</code>
            </div>
          ) : null}
          {error ? <div className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-700">{error}</div> : null}
          <button className="btn-primary">Send Invitation</button>
        </form>
      </Modal>
    </AppShell>
  );
}
