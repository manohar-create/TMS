'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/components/ui/toast-store';
import type { Employee, Team } from '@/lib/types';

const STATUS_OPTIONS = ['PLANNING', 'ACTIVE', 'ON_HOLD', 'DELAYED', 'COMPLETED', 'CANCELLED'];
const PRIORITY_OPTIONS = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'SGD', 'INR', 'AUD'];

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
  projectManagerId: '',
  status: 'PLANNING',
  type: 'Implementation',
  priority: 'MEDIUM',
  budget: '',
  currency: 'USD',
  progressPercent: 0,
  description: '',
  color: '#6366F1',
  modulesIncluded: '',
  tags: '',
  notes: '',
  applyDefaultTemplate: true,
};

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ['employees'],
    queryFn: async () => (await api.get('/users')).data,
    enabled: open,
  });
  const { data: teams } = useQuery<Team[]>({
    queryKey: ['teams'],
    queryFn: async () => (await api.get('/teams')).data,
    enabled: open,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        budget: form.budget ? Number(form.budget) : undefined,
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
        modulesIncluded: form.modulesIncluded ? form.modulesIncluded.split(',').map((s) => s.trim()).filter(Boolean) : [],
        tags: form.tags ? form.tags.split(',').map((s) => s.trim()).filter(Boolean) : [],
        memberIds,
        teamIds,
      };
      return (await api.post('/projects', payload)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast({ title: 'Project created', description: 'Implementation tasks were generated automatically.', variant: 'success' });
      setOpen(false);
      setForm(emptyForm);
      setMemberIds([]);
      setTeamIds([]);
    },
    onError: (err) => setError(getApiErrorMessage(err, 'Could not create project.')),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </DialogTrigger>
      <DialogContent size="xl">
        <DialogHeader>
          <DialogTitle>Create a new project</DialogTitle>
          <DialogDescription>
            Standard implementation tasks (Kickoff, Requirements, Configuration, Testing…) will be generated
            automatically.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            mutation.mutate();
          }}
          className="grid gap-5"
        >
          <section className="grid gap-3 sm:grid-cols-2">
            <Field label="Project Name" required>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Project Code" required>
              <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
            </Field>
            <Field label="Customer Name">
              <Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
            </Field>
            <Field label="Client">
              <Input value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
            </Field>
          </section>

          <section className="grid gap-3 sm:grid-cols-3">
            <Field label="Country">
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </Field>
            <Field label="State">
              <Input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            </Field>
            <Field label="City">
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </Field>
          </section>

          <section className="grid gap-3 sm:grid-cols-3">
            <Field label="Start Date">
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </Field>
            <Field label="End Date">
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </Field>
            <Field label="Project Manager">
              <Select value={form.projectManagerId} onValueChange={(v) => setForm({ ...form, projectManagerId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select manager" />
                </SelectTrigger>
                <SelectContent>
                  {employees
                    ?.filter((e) => e.role === 'MANAGER' || e.role === 'SUPER_ADMIN')
                    .map((e) => (
                      <SelectItem key={e.id} value={e.id}>
                        {e.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </Field>
          </section>

          <section className="grid gap-3 sm:grid-cols-4">
            <Field label="Status">
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Project Type">
              <Input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
            </Field>
            <Field label="Color">
              <Input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-9 p-1" />
            </Field>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <Field label="Budget">
              <Input type="number" min={0} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            </Field>
            <Field label="Currency">
              <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </section>

          <Field label="Description">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
          </Field>

          <section className="grid gap-3 sm:grid-cols-2">
            <Field label="Modules Included (comma separated)">
              <Input
                value={form.modulesIncluded}
                onChange={(e) => setForm({ ...form, modulesIncluded: e.target.value })}
                placeholder="Employee Central, Payroll"
              />
            </Field>
            <Field label="Tags (comma separated)">
              <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="SAP, HCM" />
            </Field>
          </section>

          <Field label="Notes">
            <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
          </Field>

          <section className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Employee Visibility</Label>
              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-border p-2 scrollbar-thin">
                {employees?.map((emp) => (
                  <label key={emp.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-accent">
                    <Checkbox
                      checked={memberIds.includes(emp.id)}
                      onCheckedChange={(checked) =>
                        setMemberIds((prev) => (checked ? [...prev, emp.id] : prev.filter((id) => id !== emp.id)))
                      }
                    />
                    {emp.name} <span className="text-xs text-muted-foreground">({emp.role.replace('_', ' ')})</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label>Team / Department Visibility</Label>
              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-border p-2 scrollbar-thin">
                {teams?.length ? (
                  teams.map((team) => (
                    <label key={team.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-accent">
                      <Checkbox
                        checked={teamIds.includes(team.id)}
                        onCheckedChange={(checked) =>
                          setTeamIds((prev) => (checked ? [...prev, team.id] : prev.filter((id) => id !== team.id)))
                        }
                      />
                      {team.name}
                    </label>
                  ))
                ) : (
                  <p className="p-1 text-xs text-muted-foreground">No teams yet. Create one from the Teams page.</p>
                )}
              </div>
            </div>
          </section>

          <label className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={form.applyDefaultTemplate}
              onCheckedChange={(checked) => setForm({ ...form, applyDefaultTemplate: checked === true })}
            />
            Auto-generate standard implementation tasks (Kickoff → Closure)
          </label>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating…' : 'Create Project'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
    </div>
  );
}
