"use client";

import * as React from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { api } from "@/lib/client";
import { labelize } from "@/lib/enums";

interface Opt { id: string; name: string; role: string }
interface TeamInput { id?: string; name?: string; description?: string | null; managerId?: string | null; color?: string | null; status?: string; memberIds?: string[] }

export function TeamFormModal({ open, onClose, onSaved, initial }: { open: boolean; onClose: () => void; onSaved: () => void; initial?: TeamInput }) {
  const isEdit = !!initial?.id;
  const [users, setUsers] = React.useState<Opt[]>([]);
  const [form, setForm] = React.useState<TeamInput>({});
  const [memberIds, setMemberIds] = React.useState<string[]>([]);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      api.get<Opt[]>("/api/users").then(setUsers).catch(() => {});
      setForm({ color: "#0ea5e9", status: "ACTIVE", ...initial });
      setMemberIds(initial?.memberIds ?? []);
    }
  }, [open, initial]);

  const set = (k: keyof TeamInput, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, memberIds };
      if (isEdit) { await api.patch(`/api/teams/${initial!.id}`, payload); toast.success("Team updated"); }
      else { await api.post("/api/teams", payload); toast.success("Team created"); }
      onSaved(); onClose();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed to save team"); }
    finally { setSaving(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Team" : "Create Team"} size="md"
      footer={<>
        <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
        <Button type="button" onClick={submit} disabled={saving}>{saving ? "Saving…" : isEdit ? "Save" : "Create"}</Button>
      </>}>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5"><Label>Team Name *</Label><Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} required /></div>
        <div className="space-y-1.5"><Label>Description</Label><Textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>Manager</Label>
            <Select value={form.managerId ?? ""} onChange={(e) => set("managerId", e.target.value)}>
              <option value="">Select</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Color</Label>
            <input type="color" value={form.color ?? "#0ea5e9"} onChange={(e) => set("color", e.target.value)} className="h-9 w-full cursor-pointer rounded-lg border border-[var(--input)] bg-[var(--card)]" />
          </div>
        </div>
        <div>
          <Label>Members</Label>
          <div className="mt-2 grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-[var(--border)] p-3">
            {users.map((u) => (
              <label key={u.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={memberIds.includes(u.id)} onChange={(e) => setMemberIds((prev) => e.target.checked ? [...prev, u.id] : prev.filter((x) => x !== u.id))} />
                {u.name}<span className="text-xs text-[var(--muted-foreground)]">{labelize(u.role)}</span>
              </label>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
