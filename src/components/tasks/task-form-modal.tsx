"use client";

import * as React from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { api } from "@/lib/client";
import {
  PRIORITIES, TASK_STATUSES, TASK_TYPES, TASK_VISIBILITY, TASK_SOURCES, RECURRING_OPTIONS, labelize,
} from "@/lib/enums";

interface Opt { id: string; name: string }
interface EntityOpt { id: string; name: string; projectId: string }

interface TaskInput {
  id?: string; title?: string; description?: string | null; projectId?: string | null;
  entityId?: string | null; module?: string | null; sprint?: string | null; type?: string;
  assigneeId?: string | null; reporterId?: string | null; teamId?: string | null; visibility?: string;
  startDate?: string | null; dueDate?: string | null; estimatedHours?: number | null;
  priority?: string; status?: string; source?: string; tags?: string[]; recurring?: string;
  approvalRequired?: boolean;
}

function toDateInput(v?: string | null) { return v ? new Date(v).toISOString().slice(0, 10) : ""; }

export function TaskFormModal({
  open, onClose, onSaved, initial, defaults,
}: {
  open: boolean; onClose: () => void; onSaved: () => void; initial?: TaskInput; defaults?: Partial<TaskInput>;
}) {
  const isEdit = !!initial?.id;
  const [projects, setProjects] = React.useState<Opt[]>([]);
  const [entities, setEntities] = React.useState<EntityOpt[]>([]);
  const [users, setUsers] = React.useState<Opt[]>([]);
  const [teams, setTeams] = React.useState<Opt[]>([]);
  const [form, setForm] = React.useState<TaskInput>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      api.get<Opt[]>("/api/projects").then(setProjects).catch(() => {});
      api.get<EntityOpt[]>("/api/entities").then(setEntities).catch(() => {});
      api.get<Opt[]>("/api/users").then(setUsers).catch(() => {});
      api.get<Opt[]>("/api/teams").then(setTeams).catch(() => {});
      setForm({
        type: "TASK", priority: "MEDIUM", status: "NEW", source: "MANUAL",
        visibility: "PROJECT", recurring: "NONE", ...defaults, ...initial,
      });
    }
  }, [open, initial, defaults]);

  const set = (k: keyof TaskInput, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) { await api.patch(`/api/tasks/${initial!.id}`, form); toast.success("Task updated"); }
      else { await api.post("/api/tasks", form); toast.success("Task created"); }
      onSaved(); onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save task");
    } finally { setSaving(false); }
  }

  const projectEntities = entities.filter((e) => e.projectId === form.projectId);

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Task" : "Create Task"} size="lg"
      footer={<>
        <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
        <Button type="button" onClick={submit} disabled={saving}>{saving ? "Saving…" : isEdit ? "Save" : "Create Task"}</Button>
      </>}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5"><Label>Title *</Label><Input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Description</Label><Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>Project</Label>
            <Select value={form.projectId ?? ""} onChange={(e) => { set("projectId", e.target.value); set("entityId", ""); }}>
              <option value="">None</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Entity</Label>
            <Select value={form.entityId ?? ""} onChange={(e) => set("entityId", e.target.value)} disabled={!form.projectId}>
              <option value="">None</option>
              {projectEntities.map((en) => <option key={en.id} value={en.id}>{en.name}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Assignee</Label>
            <Select value={form.assigneeId ?? ""} onChange={(e) => set("assigneeId", e.target.value)}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Team (for team tasks)</Label>
            <Select value={form.teamId ?? ""} onChange={(e) => set("teamId", e.target.value)}>
              <option value="">None</option>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Visibility</Label>
            <Select value={form.visibility} onChange={(e) => set("visibility", e.target.value)}>
              {TASK_VISIBILITY.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Type</Label>
            <Select value={form.type} onChange={(e) => set("type", e.target.value)}>
              {TASK_TYPES.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Priority</Label>
            <Select value={form.priority} onChange={(e) => set("priority", e.target.value)}>
              {PRIORITIES.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Status</Label>
            <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
              {TASK_STATUSES.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Start Date</Label><Input type="date" value={toDateInput(form.startDate)} onChange={(e) => set("startDate", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Due Date</Label><Input type="date" value={toDateInput(form.dueDate)} onChange={(e) => set("dueDate", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Estimated Hours</Label><Input type="number" value={form.estimatedHours ?? ""} onChange={(e) => set("estimatedHours", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Source</Label>
            <Select value={form.source} onChange={(e) => set("source", e.target.value)}>
              {TASK_SOURCES.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Recurring</Label>
            <Select value={form.recurring} onChange={(e) => set("recurring", e.target.value)}>
              {RECURRING_OPTIONS.map((v) => <option key={v} value={v}>{labelize(v)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Module</Label><Input value={form.module ?? ""} onChange={(e) => set("module", e.target.value)} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!form.approvalRequired} onChange={(e) => set("approvalRequired", e.target.checked)} />
          Approval required before completion
        </label>
      </form>
    </Modal>
  );
}
