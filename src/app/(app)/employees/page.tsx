"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, UserCog, Loader2, Trash2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Input, Select, Label } from "@/components/ui/input";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/tags";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { ROLES, ROLE_LABELS, labelize } from "@/lib/enums";

interface EmployeeRow {
  id: string; name: string; email: string; employeeId?: string | null; department?: string | null;
  designation?: string | null; country?: string | null; role: string; status: string;
  profilePicture?: string | null; reportingManager?: { name: string } | null;
  _count: { assignedTasks: number };
}

export default function EmployeesPage() {
  const user = useCurrentUser();
  const [users, setUsers] = React.useState<EmployeeRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState<Record<string, string>>({ role: "EMPLOYEE" });

  const load = React.useCallback(async () => {
    setLoading(true);
    try { setUsers(await api.get<EmployeeRow[]>("/api/users")); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/api/users", form);
      toast.success(`Invitation sent to ${form.email}`);
      setForm({ role: "EMPLOYEE" }); setOpen(false); load();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed to invite"); }
    finally { setSaving(false); }
  }

  async function updateRole(id: string, role: string) {
    try { await api.patch(`/api/users/${id}`, { role }); toast.success("Role updated"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  async function del(id: string) {
    if (!confirm("Delete this user?")) return;
    try { await api.del(`/api/users/${id}`); toast.success("User deleted"); load(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div>
      <PageHeader title="Employees" description="Invite team members and manage roles & access."
        actions={can(user.role, "user:invite") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Invite Employee</Button>} />

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : users.length === 0 ? (
        <EmptyState icon={UserCog} title="No employees" />
      ) : (
        <Card><CardContent className="p-0"><div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
              <tr><th className="p-3">Employee</th><th className="p-3">Employee ID</th><th className="p-3">Department</th><th className="p-3">Role</th><th className="p-3">Status</th><th className="p-3">Tasks</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border)] transition hover:bg-[var(--muted)]">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} src={u.profilePicture} size={32} />
                      <div><p className="font-medium">{u.name}</p><p className="text-xs text-[var(--muted-foreground)]">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="p-3 text-[var(--muted-foreground)]">{u.employeeId ?? "—"}</td>
                  <td className="p-3 text-[var(--muted-foreground)]">{u.department ?? "—"}<br /><span className="text-xs">{u.designation}</span></td>
                  <td className="p-3">
                    {can(user.role, "user:manage") && u.id !== user.id ? (
                      <Select value={u.role} onChange={(e) => updateRole(u.id, e.target.value)} className="h-8 w-auto">
                        {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                      </Select>
                    ) : <Badge className="bg-[var(--accent)] text-[var(--accent-foreground)]">{labelize(u.role)}</Badge>}
                  </td>
                  <td className="p-3"><StatusBadge status={u.status === "INVITED" ? "WAITING" : u.status === "ACTIVE" ? "COMPLETED" : "CANCELLED"} /></td>
                  <td className="p-3 text-[var(--muted-foreground)]">{u._count.assignedTasks}</td>
                  <td className="p-3">
                    {can(user.role, "user:delete") && u.id !== user.id && (
                      <Button variant="ghost" size="icon" onClick={() => del(u.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></CardContent></Card>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Invite Employee" description="An invitation is created with a temporary password (password123)."
        footer={<>
          <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="button" onClick={invite} disabled={saving}><Mail className="h-4 w-4" /> {saving ? "Sending…" : "Send Invitation"}</Button>
        </>}>
        <form onSubmit={invite} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2"><Label>Full Name *</Label><Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} required /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label>Email *</Label><Input type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)} required /></div>
          <div className="space-y-1.5"><Label>Employee ID</Label><Input value={form.employeeId ?? ""} onChange={(e) => set("employeeId", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Role</Label>
            <Select value={form.role} onChange={(e) => set("role", e.target.value)}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}</Select>
          </div>
          <div className="space-y-1.5"><Label>Department</Label><Input value={form.department ?? ""} onChange={(e) => set("department", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Designation</Label><Input value={form.designation ?? ""} onChange={(e) => set("designation", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Country</Label><Input value={form.country ?? ""} onChange={(e) => set("country", e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Timezone</Label><Input value={form.timezone ?? ""} onChange={(e) => set("timezone", e.target.value)} placeholder="Asia/Kolkata" /></div>
        </form>
      </Modal>
    </div>
  );
}
