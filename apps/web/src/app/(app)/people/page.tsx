'use client';

import { Copy, Loader2, Mail, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { ROLE_LABELS } from '@/lib/constants';
import { formatDate, relativeTime } from '@/lib/utils';

const ROLE_BADGES: Record<string, string> = {
  SUPER_ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  MANAGER: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  TEAM_LEAD: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  EMPLOYEE: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function PeoplePage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [invitations, setInvitations] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<any>(null);

  const load = useCallback(() => {
    api(`/users?search=${encodeURIComponent(search)}`).then(setUsers).catch(() => {});
    api('/users/invitations').then(setInvitations).catch(() => {});
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const removeUser = async (u: any) => {
    if (!confirm(`Delete user ${u.name}?`)) return;
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      toast.success('User deleted');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const revokeInvite = async (id: string) => {
    await api(`/users/invitations/${id}`, { method: 'DELETE' });
    toast.success('Invitation revoked');
    load();
  };

  const copyLink = (inv: any) => {
    navigator.clipboard.writeText(`${window.location.origin}/accept-invitation?token=${inv.token}`);
    toast.success('Invitation link copied — send it to the employee');
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">People</h1>
          <p className="text-sm text-muted-foreground">{users.length} employees</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}><UserPlus /> Invite employee</Button>
      </div>

      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="invitations">Invitations ({invitations.filter((i) => !i.accepted).length})</TabsTrigger>
        </TabsList>

        <TabsContent value="employees" className="space-y-3">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search people…"
              className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full min-w-[800px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                  {['Employee', 'ID', 'Role', 'Department', 'Designation', 'Country', 'Reports To', 'Status', ''].map((h, i) => (
                    <th key={i} className="px-4 py-2.5 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-0 hover:bg-accent/40">
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <Avatar name={u.name} size="md" />
                        <span>
                          <span className="block font-medium">{u.name}</span>
                          <span className="block text-xs text-muted-foreground">{u.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{u.employeeId ?? '—'}</td>
                    <td className="px-4 py-2.5"><Badge className={ROLE_BADGES[u.role]}>{ROLE_LABELS[u.role]}</Badge></td>
                    <td className="px-4 py-2.5">{u.department ?? '—'}</td>
                    <td className="px-4 py-2.5">{u.designation ?? '—'}</td>
                    <td className="px-4 py-2.5">{u.country ?? '—'}</td>
                    <td className="px-4 py-2.5">{u.reportingTo?.name ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <Badge className={u.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => setEditTarget(u)}>Edit</Button>
                        {user?.role === 'SUPER_ADMIN' && u.id !== user.id && (
                          <Button variant="ghost" size="icon" onClick={() => removeUser(u)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="invitations">
          <div className="space-y-2">
            {invitations.length === 0 && (
              <Card><CardContent className="py-12 text-center text-muted-foreground">No invitations sent yet.</CardContent></Card>
            )}
            {invitations.map((inv) => (
              <div key={inv.id} className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{inv.email}</span>
                  <span className="block text-xs text-muted-foreground">
                    {ROLE_LABELS[inv.role]} · invited by {inv.invitedBy?.name} · {relativeTime(inv.createdAt)} · expires {formatDate(inv.expiresAt)}
                  </span>
                </span>
                {inv.accepted ? (
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Accepted</Badge>
                ) : (
                  <>
                    <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">Pending</Badge>
                    <Button variant="outline" size="sm" onClick={() => copyLink(inv)}><Copy /> Copy link</Button>
                    <Button variant="ghost" size="icon" onClick={() => revokeInvite(inv.id)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} onDone={load} />
      {editTarget && <EditUserDialog user={editTarget} onClose={() => setEditTarget(null)} onDone={load} />}
    </div>
  );
}

function InviteDialog({ open, onOpenChange, onDone }: any) {
  const [projects, setProjects] = useState<any[]>([]);
  const [form, setForm] = useState<any>({ email: '', name: '', role: 'EMPLOYEE', department: '', designation: '', projectIds: [] });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (open) {
      api('/projects').then(setProjects).catch(() => {});
      setResult(null);
      setForm({ email: '', name: '', role: 'EMPLOYEE', department: '', designation: '', projectIds: [] });
    }
  }, [open]);

  const toggleProject = (id: string) =>
    setForm((f: any) => ({
      ...f,
      projectIds: f.projectIds.includes(id) ? f.projectIds.filter((p: string) => p !== id) : [...f.projectIds, id],
    }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const inv = await api('/users/invitations', { method: 'POST', json: form });
      setResult(inv);
      toast.success('Invitation created');
      onDone();
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Invite employee</DialogTitle></DialogHeader>
        {result ? (
          <div className="space-y-3">
            <p className="text-sm">
              Invitation for <b>{result.email}</b> created. In production the link is emailed automatically —
              for now copy it and share it:
            </p>
            <div className="flex gap-2">
              <Input readOnly value={`${window.location.origin}/accept-invitation?token=${result.token}`} />
              <Button
                variant="outline" size="icon"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/accept-invitation?token=${result.token}`);
                  toast.success('Copied');
                }}
              >
                <Copy />
              </Button>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <Label>Email *</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div>
                <Label>Role</Label>
                <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </Select>
              </div>
              <div><Label>Department</Label><Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
              <div><Label>Designation</Label><Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
            </div>
            <div>
              <Label>Grant access to projects</Label>
              <div className="grid max-h-32 gap-1 overflow-y-auto rounded-md border p-2 scrollbar-thin">
                {projects.map((p) => (
                  <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-accent">
                    <input type="checkbox" className="accent-[hsl(var(--primary))]" checked={form.projectIds.includes(p.id)} onChange={() => toggleProject(p.id)} />
                    {p.name}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={busy}>
                {busy && <Loader2 className="animate-spin" />} <Plus /> Send invitation
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditUserDialog({ user, onClose, onDone }: any) {
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState<any>({
    name: user.name, employeeId: user.employeeId ?? '', role: user.role,
    department: user.department ?? '', designation: user.designation ?? '',
    country: user.country ?? '', timezone: user.timezone ?? '',
    reportingToId: user.reportingTo?.id ?? '', status: user.status,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => { api('/users').then(setUsers).catch(() => {}); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(`/users/${user.id}`, {
        method: 'PATCH',
        json: { ...form, reportingToId: form.reportingToId || null },
      });
      toast.success('User updated');
      onClose();
      onDone();
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Edit {user.name}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Employee ID</Label><Input value={form.employeeId} onChange={(e) => setForm({ ...form, employeeId: e.target.value })} /></div>
          <div>
            <Label>Role</Label>
            <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {['ACTIVE', 'INVITED', 'SUSPENDED', 'INACTIVE'].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </div>
          <div><Label>Department</Label><Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
          <div><Label>Designation</Label><Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
          <div><Label>Country</Label><Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></div>
          <div><Label>Timezone</Label><Input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} /></div>
          <div className="col-span-2">
            <Label>Reporting manager</Label>
            <Select value={form.reportingToId} onChange={(e) => setForm({ ...form, reportingToId: e.target.value })}>
              <option value="">— None —</option>
              {users.filter((u) => u.id !== user.id).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
