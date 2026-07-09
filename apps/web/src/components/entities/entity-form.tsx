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

export function EntityFormDialog({
  open, onOpenChange, onSaved, projectId, entity,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  projectId?: string;
  entity?: any;
}) {
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>({});

  useEffect(() => {
    if (!open) return;
    api('/users').then(setUsers).catch(() => {});
    if (!projectId && !entity) api('/projects').then(setProjects).catch(() => {});
    setForm(entity ? {
      projectId: entity.projectId, name: entity.name, code: entity.code,
      country: entity.country ?? '', timezone: entity.timezone ?? '', currency: entity.currency ?? '',
      language: entity.language ?? '', startDate: entity.startDate?.slice(0, 10) ?? '',
      endDate: entity.endDate?.slice(0, 10) ?? '', status: entity.status,
      ownerId: entity.ownerId ?? '', description: entity.description ?? '', notes: entity.notes ?? '',
    } : {
      projectId: projectId ?? '', name: '', code: '', country: '', timezone: '', currency: '',
      language: 'English', startDate: '', endDate: '', status: 'ACTIVE', ownerId: '',
      description: '', notes: '',
    });
  }, [open, entity, projectId]);

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      ...form,
      ownerId: form.ownerId || undefined,
      startDate: form.startDate || undefined,
      endDate: form.endDate || undefined,
    };
    try {
      if (entity) await api(`/entities/${entity.id}`, { method: 'PATCH', json: payload });
      else await api('/entities', { method: 'POST', json: payload });
      toast.success(entity ? 'Entity updated' : 'Entity created');
      onOpenChange(false);
      onSaved();
    } catch (err: any) {
      // duplicate name/code error popup
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{entity ? 'Edit entity' : 'Create entity'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-2 gap-3">
          {!projectId && !entity && (
            <div className="col-span-2">
              <Label>Project *</Label>
              <Select required value={form.projectId ?? ''} onChange={(e) => set('projectId', e.target.value)}>
                <option value="">— Select project —</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
          )}
          <div>
            <Label>Entity name *</Label>
            <Input required value={form.name ?? ''} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Singapore" />
          </div>
          <div>
            <Label>Entity code *</Label>
            <Input required value={form.code ?? ''} onChange={(e) => set('code', e.target.value)} placeholder="e.g. SF-SG" />
          </div>
          <div>
            <Label>Country</Label>
            <Input value={form.country ?? ''} onChange={(e) => set('country', e.target.value)} />
          </div>
          <div>
            <Label>Time zone</Label>
            <Input value={form.timezone ?? ''} onChange={(e) => set('timezone', e.target.value)} placeholder="Asia/Singapore" />
          </div>
          <div>
            <Label>Currency</Label>
            <Input value={form.currency ?? ''} onChange={(e) => set('currency', e.target.value)} placeholder="SGD" />
          </div>
          <div>
            <Label>Language</Label>
            <Input value={form.language ?? ''} onChange={(e) => set('language', e.target.value)} />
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
            <Label>Status</Label>
            <Select value={form.status ?? 'ACTIVE'} onChange={(e) => set('status', e.target.value)}>
              {['ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'].map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Owner</Label>
            <Select value={form.ownerId ?? ''} onChange={(e) => set('ownerId', e.target.value)}>
              <option value="">— None —</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div className="col-span-2">
            <Label>Description</Label>
            <Textarea value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="col-span-2">
            <Label>Notes</Label>
            <Input value={form.notes ?? ''} onChange={(e) => set('notes', e.target.value)} />
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {entity ? 'Save' : 'Create entity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
