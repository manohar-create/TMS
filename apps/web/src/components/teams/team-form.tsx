'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function TeamFormDialog({ open, onOpenChange, onSaved, team }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  team?: any;
}) {
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!open) return;
    api('/users').then(setUsers).catch(() => {});
    api('/projects').then(setProjects).catch(() => {});
    setForm(team ? {
      name: team.name, description: team.description ?? '', managerId: team.managerId ?? '',
      projectId: team.projectId ?? '', color: team.color ?? COLORS[0], status: team.status,
      memberIds: team.members?.map((m: any) => m.userId) ?? [],
    } : {
      name: '', description: '', managerId: '', projectId: '', color: COLORS[0],
      status: 'ACTIVE', memberIds: [],
    });
  }, [open, team]);

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));
  const toggleMember = (id: string) =>
    set('memberIds', form.memberIds?.includes(id)
      ? form.memberIds.filter((m: string) => m !== id)
      : [...(form.memberIds ?? []), id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, managerId: form.managerId || undefined, projectId: form.projectId || undefined };
    try {
      if (team) await api(`/teams/${team.id}`, { method: 'PATCH', json: payload });
      else await api('/teams', { method: 'POST', json: payload });
      toast.success(team ? 'Team updated' : 'Team created');
      onOpenChange(false);
      onSaved();
    } catch (err: any) { toast.error(err.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>{team ? 'Edit team' : 'Create team'}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label>Team name *</Label>
            <Input required value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Manager</Label>
              <Select value={form.managerId ?? ''} onChange={(e) => set('managerId', e.target.value)}>
                <option value="">— Me —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Linked project (optional)</Label>
              <Select value={form.projectId ?? ''} onChange={(e) => set('projectId', e.target.value)}>
                <option value="">— None —</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label>Color</Label>
            <div className="flex gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c} type="button" onClick={() => set('color', c)}
                  className={`h-6 w-6 rounded-full transition-transform ${form.color === c ? 'scale-110 ring-2 ring-ring ring-offset-2 ring-offset-card' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div>
            <Label>Members</Label>
            <div className="grid max-h-40 grid-cols-2 gap-1 overflow-y-auto rounded-md border p-2 scrollbar-thin">
              {users.map((u) => (
                <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-accent">
                  <input
                    type="checkbox" className="accent-[hsl(var(--primary))]"
                    checked={form.memberIds?.includes(u.id) ?? false}
                    onChange={() => toggleMember(u.id)}
                  />
                  <span className="truncate">{u.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {team ? 'Save' : 'Create team'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
