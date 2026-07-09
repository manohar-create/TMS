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
import { PROJECT_STATUSES, PRIORITIES } from '@/lib/constants';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export function ProjectFormDialog({
  open, onOpenChange, onSaved, project,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  project?: any;
}) {
  const [users, setUsers] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!open) return;
    api('/users').then(setUsers).catch(() => {});
    setForm(project ? {
      name: project.name, code: project.code, customerName: project.customerName ?? '',
      client: project.client ?? '', country: project.country ?? '', state: project.state ?? '',
      city: project.city ?? '', startDate: project.startDate?.slice(0, 10) ?? '',
      endDate: project.endDate?.slice(0, 10) ?? '', managerId: project.managerId ?? '',
      status: project.status, type: project.type ?? '', priority: project.priority,
      budget: project.budget ?? '', currency: project.currency ?? 'USD',
      description: project.description ?? '', color: project.color ?? COLORS[0],
      modulesIncluded: (project.modulesIncluded ?? []).join(', '),
      departments: (project.departments ?? []).join(', '),
      tags: (project.tags ?? []).join(', '), notes: project.notes ?? '',
      memberIds: project.members?.map((m: any) => m.userId) ?? [],
    } : {
      name: '', code: '', customerName: '', client: '', country: '', state: '', city: '',
      startDate: '', endDate: '', managerId: '', status: 'PLANNING', type: 'Implementation',
      priority: 'MEDIUM', budget: '', currency: 'USD', description: '', color: COLORS[0],
      modulesIncluded: '', departments: '', tags: '', notes: '', memberIds: [],
      autoGenerateTasks: true,
    });
  }, [open, project]);

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));

  const toggleMember = (id: string) =>
    set('memberIds', form.memberIds?.includes(id)
      ? form.memberIds.filter((m: string) => m !== id)
      : [...(form.memberIds ?? []), id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const csv = (v: string) => v ? v.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
    const payload: any = {
      ...form,
      budget: form.budget ? Number(form.budget) : undefined,
      managerId: form.managerId || undefined,
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
      modulesIncluded: csv(form.modulesIncluded),
      departments: csv(form.departments),
      tags: csv(form.tags),
    };
    try {
      if (project) await api(`/projects/${project.id}`, { method: 'PATCH', json: payload });
      else await api('/projects', { method: 'POST', json: payload });
      toast.success(project ? 'Project updated' : 'Project created — implementation tasks generated');
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      // duplicate name/code errors surface here as a popup
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : 'Create project'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          <div className="col-span-2 sm:col-span-1">
            <Label>Project name *</Label>
            <Input required value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <Label>Project code *</Label>
            <Input required value={form.code ?? ''} onChange={(e) => set('code', e.target.value)} placeholder="e.g. SF-2026" />
          </div>
          <div>
            <Label>Customer name</Label>
            <Input value={form.customerName ?? ''} onChange={(e) => set('customerName', e.target.value)} />
          </div>
          <div>
            <Label>Client</Label>
            <Input value={form.client ?? ''} onChange={(e) => set('client', e.target.value)} />
          </div>
          <div>
            <Label>Country</Label>
            <Input value={form.country ?? ''} onChange={(e) => set('country', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>State</Label>
              <Input value={form.state ?? ''} onChange={(e) => set('state', e.target.value)} />
            </div>
            <div>
              <Label>City</Label>
              <Input value={form.city ?? ''} onChange={(e) => set('city', e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Start date</Label>
            <Input type="date" value={form.startDate ?? ''} onChange={(e) => set('startDate', e.target.value)} />
          </div>
          <div>
            <Label>End date</Label>
            <Input type="date" value={form.endDate ?? ''} onChange={(e) => set('endDate', e.target.value)} />
          </div>
          <div>
            <Label>Project manager</Label>
            <Select value={form.managerId ?? ''} onChange={(e) => set('managerId', e.target.value)}>
              <option value="">— Select —</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </Select>
          </div>
          <div>
            <Label>Project type</Label>
            <Select value={form.type ?? ''} onChange={(e) => set('type', e.target.value)}>
              {['Implementation', 'Migration', 'Support', 'Upgrade', 'Rollout', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={form.priority} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Budget</Label>
              <Input type="number" min="0" value={form.budget ?? ''} onChange={(e) => set('budget', e.target.value)} />
            </div>
            <div>
              <Label>Currency</Label>
              <Select value={form.currency ?? 'USD'} onChange={(e) => set('currency', e.target.value)}>
                {['USD', 'EUR', 'GBP', 'SGD', 'INR', 'AUD', 'AED'].map((c) => <option key={c}>{c}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label>Color</Label>
            <div className="flex gap-1.5 pt-1">
              {COLORS.map((c) => (
                <button
                  key={c} type="button" onClick={() => set('color', c)}
                  className={`h-6 w-6 rounded-full transition-transform ${form.color === c ? 'scale-110 ring-2 ring-ring ring-offset-2 ring-offset-card' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="col-span-2">
            <Label>Description</Label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <Label>Modules included (comma separated)</Label>
            <Input value={form.modulesIncluded ?? ''} onChange={(e) => set('modulesIncluded', e.target.value)} placeholder="Employee Central, Payroll" />
          </div>
          <div>
            <Label>Departments (comma separated)</Label>
            <Input value={form.departments ?? ''} onChange={(e) => set('departments', e.target.value)} placeholder="SAP, HR, Finance" />
          </div>
          <div>
            <Label>Tags (comma separated)</Label>
            <Input value={form.tags ?? ''} onChange={(e) => set('tags', e.target.value)} />
          </div>
          <div>
            <Label>Notes</Label>
            <Input value={form.notes ?? ''} onChange={(e) => set('notes', e.target.value)} />
          </div>

          <div className="col-span-2">
            <Label>Employee visibility — only selected people can see this project</Label>
            <div className="grid max-h-36 grid-cols-2 gap-1 overflow-y-auto rounded-md border p-2 scrollbar-thin">
              {users.map((u) => (
                <label key={u.id} className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-sm hover:bg-accent">
                  <input
                    type="checkbox"
                    className="accent-[hsl(var(--primary))]"
                    checked={form.memberIds?.includes(u.id) ?? false}
                    onChange={() => toggleMember(u.id)}
                  />
                  <span className="truncate">{u.name}</span>
                  <span className="ml-auto truncate text-xs text-muted-foreground">{u.department ?? ''}</span>
                </label>
              ))}
            </div>
          </div>

          {!project && (
            <label className="col-span-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox" className="accent-[hsl(var(--primary))]"
                checked={form.autoGenerateTasks ?? true}
                onChange={(e) => set('autoGenerateTasks', e.target.checked)}
              />
              Auto-generate implementation tasks (Kickoff → Requirements → Configuration → Testing → Training → Go Live → Hypercare → Closure)
            </label>
          )}

          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {project ? 'Save changes' : 'Create project'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
