"use client";

import * as React from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { api } from "@/lib/client";
import { PROJECT_STATUSES, PROJECT_TYPES, PRIORITIES, labelize } from "@/lib/enums";

interface UserOpt { id: string; name: string; role: string; department?: string | null }

interface ProjectInput {
  id?: string;
  name?: string;
  code?: string;
  customerName?: string | null;
  client?: string | null;
  country?: string | null;
  state?: string | null;
  city?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  managerId?: string | null;
  status?: string;
  type?: string;
  priority?: string;
  budget?: number | null;
  currency?: string | null;
  color?: string | null;
  description?: string | null;
  modules?: string[];
  departments?: string[];
  tags?: string[];
  notes?: string | null;
}

function toDateInput(v?: string | null) {
  if (!v) return "";
  return new Date(v).toISOString().slice(0, 10);
}

export function ProjectFormModal({
  open,
  onClose,
  onSaved,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initial?: ProjectInput;
}) {
  const isEdit = !!initial?.id;
  const [users, setUsers] = React.useState<UserOpt[]>([]);
  const [memberIds, setMemberIds] = React.useState<string[]>([]);
  const [autoTasks, setAutoTasks] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<ProjectInput>({});

  React.useEffect(() => {
    if (open) {
      api.get<UserOpt[]>("/api/users").then(setUsers).catch(() => {});
      setForm({
        status: "ACTIVE",
        type: "IMPLEMENTATION",
        priority: "MEDIUM",
        currency: "USD",
        color: "#6366f1",
        ...initial,
      });
    }
  }, [open, initial]);

  const set = (k: keyof ProjectInput, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        budget: form.budget ? Number(form.budget) : null,
        modules: form.modules,
        memberIds,
        autoGenerateTasks: autoTasks,
      };
      if (isEdit) {
        await api.patch(`/api/projects/${initial!.id}`, payload);
        toast.success("Project updated");
      } else {
        await api.post("/api/projects", payload);
        toast.success("Project created" + (autoTasks ? " with implementation tasks" : ""));
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project");
    } finally {
      setSaving(false);
    }
  }

  const csv = (arr?: string[]) => (arr ?? []).join(", ");
  const parseCsv = (v: string) => v.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Project" : "Create Project"}
      description="Fill in the details below. Fields marked * are required."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} type="button">Cancel</Button>
          <Button onClick={submit} disabled={saving} type="button">
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create Project"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project Name *">
            <Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} required />
          </Field>
          <Field label="Project Code *">
            <Input value={form.code ?? ""} onChange={(e) => set("code", e.target.value)} placeholder="e.g. SAP-01" required />
          </Field>
          <Field label="Customer Name">
            <Input value={form.customerName ?? ""} onChange={(e) => set("customerName", e.target.value)} />
          </Field>
          <Field label="Client">
            <Input value={form.client ?? ""} onChange={(e) => set("client", e.target.value)} />
          </Field>
          <Field label="Country">
            <Input value={form.country ?? ""} onChange={(e) => set("country", e.target.value)} />
          </Field>
          <Field label="State / City">
            <Input value={form.state ?? ""} onChange={(e) => set("state", e.target.value)} placeholder="State" />
          </Field>
          <Field label="Start Date">
            <Input type="date" value={toDateInput(form.startDate)} onChange={(e) => set("startDate", e.target.value)} />
          </Field>
          <Field label="End Date">
            <Input type="date" value={toDateInput(form.endDate)} onChange={(e) => set("endDate", e.target.value)} />
          </Field>
          <Field label="Project Manager">
            <Select value={form.managerId ?? ""} onChange={(e) => set("managerId", e.target.value)}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
              {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </Select>
          </Field>
          <Field label="Type">
            <Select value={form.type} onChange={(e) => set("type", e.target.value)}>
              {PROJECT_TYPES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </Select>
          </Field>
          <Field label="Priority">
            <Select value={form.priority} onChange={(e) => set("priority", e.target.value)}>
              {PRIORITIES.map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </Select>
          </Field>
          <Field label="Budget">
            <Input type="number" value={form.budget ?? ""} onChange={(e) => set("budget", e.target.value)} />
          </Field>
          <Field label="Currency">
            <Input value={form.currency ?? ""} onChange={(e) => set("currency", e.target.value)} />
          </Field>
          <Field label="Color">
            <input type="color" value={form.color ?? "#6366f1"} onChange={(e) => set("color", e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-[var(--input)] bg-[var(--card)]" />
          </Field>
        </div>

        <Field label="Modules Included (comma separated)">
          <Input value={csv(form.modules)} onChange={(e) => set("modules", parseCsv(e.target.value))} placeholder="Core, Reporting, Integrations" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Departments (comma separated)">
            <Input value={csv(form.departments)} onChange={(e) => set("departments", parseCsv(e.target.value))} placeholder="SAP, Finance" />
          </Field>
          <Field label="Tags (comma separated)">
            <Input value={csv(form.tags)} onChange={(e) => set("tags", parseCsv(e.target.value))} placeholder="enterprise, priority" />
          </Field>
        </div>

        <Field label="Description">
          <Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} />
        </Field>

        {!isEdit && (
          <div>
            <Label>Employee Visibility (project members)</Label>
            <div className="mt-2 grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-[var(--border)] p-3">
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
                  <span className="text-xs text-[var(--muted-foreground)]">{labelize(u.role)}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {!isEdit && (
          <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--muted)] p-3 text-sm">
            <input type="checkbox" checked={autoTasks} onChange={(e) => setAutoTasks(e.target.checked)} />
            <span>
              Auto-generate implementation tasks (Kickoff, Requirements, Configuration, Testing, Training, Go Live, Hypercare, Closure)
            </span>
          </label>
        )}
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
