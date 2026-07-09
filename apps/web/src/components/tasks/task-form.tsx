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
import { PRIORITIES, TASK_STATUSES, STATUS_LABELS } from '@/lib/constants';

export function TaskFormDialog({
  open, onOpenChange, onSaved, task, defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  task?: any;
  defaults?: { projectId?: string; entityId?: string; teamId?: string; status?: string };
}) {
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [entities, setEntities] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!open) return;
    api('/users').then(setUsers).catch(() => {});
    api('/projects').then(setProjects).catch(() => {});
    api('/teams').then(setTeams).catch(() => {});
    setForm(task ? {
      title: task.title, description: task.description ?? '',
      projectId: task.project?.id ?? '', entityId: task.entity?.id ?? '',
      teamId: task.team?.id ?? '', module: task.module ?? '', sprint: task.sprint ?? '',
      type: task.type ?? 'TASK', milestoneId: task.milestone?.id ?? '',
      assigneeId: task.assignee?.id ?? '', reporterId: task.reporter?.id ?? '',
      startDate: task.startDate?.slice(0, 10) ?? '', dueDate: task.dueDate?.slice(0, 10) ?? '',
      estimatedHours: task.estimatedHours ?? '', priority: task.priority, status: task.status,
      tags: (task.tags ?? []).join(', '), approvalRequired: task.approvalRequired ?? false,
      recurrence: task.recurrence ?? 'NONE', completionPct: task.completionPct ?? 0,
    } : {
      title: '', description: '', projectId: defaults?.projectId ?? '',
      entityId: defaults?.entityId ?? '', teamId: defaults?.teamId ?? '',
      module: '', sprint: '', type: 'TASK', milestoneId: '', assigneeId: '', reporterId: '',
      startDate: '', dueDate: '', estimatedHours: '', priority: 'MEDIUM',
      status: defaults?.status ?? 'NEW', tags: '', approvalRequired: false,
      recurrence: 'NONE', checklistText: '',
    });
  }, [open, task, defaults]);

  useEffect(() => {
    if (!form.projectId) { setEntities([]); setMilestones([]); return; }
    api(`/entities?projectId=${form.projectId}`).then(setEntities).catch(() => {});
    api(`/projects/${form.projectId}`)
      .then((p) => setMilestones(p.milestones ?? []))
      .catch(() => setMilestones([]));
  }, [form.projectId]);

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload: any = {
      title: form.title,
      description: form.description || undefined,
      projectId: form.projectId || undefined,
      entityId: form.entityId || undefined,
      teamId: form.teamId || undefined,
      module: form.module || undefined,
      sprint: form.sprint || undefined,
      type: form.type,
      milestoneId: form.milestoneId || undefined,
      assigneeId: form.assigneeId || undefined,
      reporterId: form.reporterId || undefined,
      startDate: form.startDate || undefined,
      dueDate: form.dueDate || undefined,
      estimatedHours: form.estimatedHours ? Number(form.estimatedHours) : undefined,
      priority: form.priority,
      status: form.status,
      tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
      approvalRequired: form.approvalRequired,
      recurrence: form.recurrence,
    };
    if (!task && form.checklistText) {
      payload.checklist = form.checklistText.split('\n').map((s: string) => s.trim()).filter(Boolean);
    }
    if (task) payload.completionPct = Number(form.completionPct ?? 0);
    try {
      if (task) await api(`/tasks/${task.id}`, { method: 'PATCH', json: payload });
      else await api('/tasks', { method: 'POST', json: payload });
      toast.success(task ? 'Task updated' : 'Task created');
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{task ? `Edit TF-${task.taskNumber}` : 'Create task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Label>Title *</Label>
            <Input required value={form.title ?? ''} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div className="col-span-2">
            <Label>Description</Label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div>
            <Label>Project</Label>
            <Select value={form.projectId ?? ''} onChange={(e) => set('projectId', e.target.value)}>
              <option value="">— None —</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Entity</Label>
            <Select value={form.entityId ?? ''} onChange={(e) => set('entityId', e.target.value)} disabled={!form.projectId}>
              <option value="">— None —</option>
              {entities.map((en) => <option key={en.id} value={en.id}>{en.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Team (team task — visible to all members)</Label>
            <Select value={form.teamId ?? ''} onChange={(e) => set('teamId', e.target.value)}>
              <option value="">— Individual task —</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Milestone</Label>
            <Select value={form.milestoneId ?? ''} onChange={(e) => set('milestoneId', e.target.value)} disabled={!form.projectId}>
              <option value="">— None —</option>
              {milestones.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Module</Label>
              <Input value={form.module ?? ''} onChange={(e) => set('module', e.target.value)} />
            </div>
            <div>
              <Label>Sprint</Label>
              <Input value={form.sprint ?? ''} onChange={(e) => set('sprint', e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Task type</Label>
            <Select value={form.type ?? 'TASK'} onChange={(e) => set('type', e.target.value)}>
              {['TASK', 'BUG', 'FEATURE', 'IMPROVEMENT', 'MEETING', 'MILESTONE', 'DELIVERABLE'].map((t) => (
                <option key={t} value={t}>{t.charAt(0) + t.slice(1).toLowerCase()}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Assignee</Label>
            <Select value={form.assigneeId ?? ''} onChange={(e) => set('assigneeId', e.target.value)}>
              <option value="">— Unassigned —</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Reporter</Label>
            <Select value={form.reporterId ?? ''} onChange={(e) => set('reporterId', e.target.value)}>
              <option value="">— Me —</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div>
            <Label>Start date</Label>
            <Input type="date" value={form.startDate ?? ''} onChange={(e) => set('startDate', e.target.value)} />
          </div>
          <div>
            <Label>Due date</Label>
            <Input type="date" value={form.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value)} />
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={form.priority ?? 'MEDIUM'} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
            </Select>
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status ?? 'NEW'} onChange={(e) => set('status', e.target.value)}>
              {TASK_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </Select>
          </div>
          <div>
            <Label>Estimated hours</Label>
            <Input type="number" min="0" step="0.5" value={form.estimatedHours ?? ''} onChange={(e) => set('estimatedHours', e.target.value)} />
          </div>
          <div>
            <Label>Recurring</Label>
            <Select value={form.recurrence ?? 'NONE'} onChange={(e) => set('recurrence', e.target.value)}>
              {['NONE', 'DAILY', 'WEEKLY', 'BIWEEKLY', 'MONTHLY', 'QUARTERLY'].map((r) => (
                <option key={r} value={r}>{r.charAt(0) + r.slice(1).toLowerCase()}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Tags (comma separated)</Label>
            <Input value={form.tags ?? ''} onChange={(e) => set('tags', e.target.value)} />
          </div>
          {task ? (
            <div>
              <Label>Completion % ({form.completionPct ?? 0}%)</Label>
              <input
                type="range" min="0" max="100" step="5"
                className="w-full accent-[hsl(var(--primary))]"
                value={form.completionPct ?? 0}
                onChange={(e) => set('completionPct', e.target.value)}
              />
            </div>
          ) : (
            <div className="col-span-2">
              <Label>Checklist (one item per line)</Label>
              <Textarea
                value={form.checklistText ?? ''}
                onChange={(e) => set('checklistText', e.target.value)}
                placeholder={'Prepare document\nReview with client'}
              />
            </div>
          )}
          <label className="col-span-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox" className="accent-[hsl(var(--primary))]"
              checked={form.approvalRequired ?? false}
              onChange={(e) => set('approvalRequired', e.target.checked)}
            />
            Approval required before closing
          </label>

          <div className="col-span-2 flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {task ? 'Save changes' : 'Create task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
