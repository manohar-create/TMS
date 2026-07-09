"use client";

import * as React from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { api } from "@/lib/client";
import { labelize, USER_STATUSES } from "@/lib/enums";

interface ProjectOpt { id: string; name: string }
interface UserOpt { id: string; name: string }

interface EntityInput {
  id?: string; projectId?: string; name?: string; code?: string; country?: string | null;
  timezone?: string | null; currency?: string | null; language?: string | null;
  startDate?: string | null; endDate?: string | null; status?: string; ownerId?: string | null;
  description?: string | null; notes?: string | null;
}

function toDateInput(v?: string | null) { return v ? new Date(v).toISOString().slice(0, 10) : ""; }

export function EntityFormModal({
  open, onClose, onSaved, projectId, initial,
}: {
  open: boolean; onClose: () => void; onSaved: () => void; projectId?: string; initial?: EntityInput;
}) {
  const isEdit = !!initial?.id;
  const [projects, setProjects] = React.useState<ProjectOpt[]>([]);
  const [users, setUsers] = React.useState<UserOpt[]>([]);
  const [form, setForm] = React.useState<EntityInput>({});
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      api.get<ProjectOpt[]>("/api/projects").then(setProjects).catch(() => {});
      api.get<UserOpt[]>("/api/users").then(setUsers).catch(() => {});
      setForm({ status: "ACTIVE", projectId, ...initial });
    }
  }, [open, initial, projectId]);

  const set = (k: keyof EntityInput, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) { await api.patch(`/api/entities/${initial!.id}`, form); toast.success("Entity updated"); }
      else { await api.post("/api/entities", form); toast.success("Entity created"); }
      onSaved(); onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save entity");
    } finally { setSaving(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Entity" : "Create Entity"} size="md"
      footer={<>
        <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
        <Button type="button" onClick={submit} disabled={saving}>{saving ? "Saving…" : isEdit ? "Save" : "Create"}</Button>
      </>}>
      <form onSubmit={submit} className="space-y-4">
        {!projectId && !isEdit && (
          <div className="space-y-1.5">
            <Label>Project *</Label>
            <Select value={form.projectId ?? ""} onChange={(e) => set("projectId", e.target.value)} required>
              <option value="">Select project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>Entity Name *</Label><Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} required /></div>
          <div className="space-y-1.5"><Label>Entity Code *</Label><Input value={form.code ?? ""} onChange={(e) => set("code", e.target.value)} required /></div>
          <div className="space-y-1.5"><Label>Country</Label><Input value={form.country ?? ""} onChange={(e) => set("country", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Timezone</Label><Input value={form.timezone ?? ""} onChange={(e) => set("timezone", e.target.value)} placeholder="Asia/Singapore" /></div>
          <div className="space-y-1.5"><Label>Currency</Label><Input value={form.currency ?? ""} onChange={(e) => set("currency", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Language</Label><Input value={form.language ?? ""} onChange={(e) => set("language", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Start Date</Label><Input type="date" value={toDateInput(form.startDate)} onChange={(e) => set("startDate", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>End Date</Label><Input type="date" value={toDateInput(form.endDate)} onChange={(e) => set("endDate", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Status</Label>
            <Select value={form.status} onChange={(e) => set("status", e.target.value)}>
              {USER_STATUSES.filter((s) => s !== "INVITED").map((s) => <option key={s} value={s}>{labelize(s)}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Owner</Label>
            <Select value={form.ownerId ?? ""} onChange={(e) => set("ownerId", e.target.value)}>
              <option value="">Unassigned</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
        </div>
        <div className="space-y-1.5"><Label>Description</Label><Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
      </form>
    </Modal>
  );
}
