"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Users2, ArrowLeft, Pencil, Trash2, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/tags";
import { TeamFormModal } from "@/components/teams/team-form-modal";
import { TaskFormModal } from "@/components/tasks/task-form-modal";
import { TaskTable } from "@/app/(app)/projects/[id]/page";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";

interface TeamDetail {
  id: string; name: string; description?: string | null; status: string; color?: string | null;
  manager?: { id: string; name: string; profilePicture?: string | null } | null;
  members: { user: { id: string; name: string; email: string; designation?: string | null; profilePicture?: string | null } }[];
}

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const [team, setTeam] = React.useState<TeamDetail | null>(null);
  const [tasks, setTasks] = React.useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [loading, setLoading] = React.useState(true);
  const [editOpen, setEditOpen] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      const [t, tk] = await Promise.all([api.get<TeamDetail>(`/api/teams/${id}`), api.get<any[]>(`/api/tasks?teamId=${id}`)]); // eslint-disable-line @typescript-eslint/no-explicit-any
      setTeam(t); setTasks(tk);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  async function del() {
    if (!confirm("Delete this team?")) return;
    try { await api.del(`/api/teams/${id}`); toast.success("Team deleted"); router.push("/teams"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>;
  if (!team) return <p>Team not found.</p>;

  return (
    <div>
      <Link href="/teams" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ArrowLeft className="h-4 w-4" /> Back to Teams</Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl text-white" style={{ background: team.color ?? "#0ea5e9" }}><Users2 className="h-7 w-7" /></div>
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-bold">{team.name}</h1><StatusBadge status={team.status} /></div>
            <p className="text-sm text-[var(--muted-foreground)]">Managed by {team.manager?.name ?? "—"} · {team.members.length} members</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setTaskOpen(true)}><Plus className="h-4 w-4" /> Team Task</Button>
          {can(user.role, "team:edit") && <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" /></Button>}
          {can(user.role, "team:delete") && <Button variant="destructive" onClick={del}><Trash2 className="h-4 w-4" /></Button>}
        </div>
      </div>

      {team.description && <p className="mt-4 text-sm text-[var(--muted-foreground)]">{team.description}</p>}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1"><CardContent className="p-5">
          <h3 className="mb-3 font-semibold">Members</h3>
          <div className="space-y-3">
            {team.members.map((m) => (
              <div key={m.user.id} className="flex items-center gap-3">
                <Avatar name={m.user.name} src={m.user.profilePicture} size={32} />
                <div><p className="text-sm font-medium">{m.user.name}</p><p className="text-xs text-[var(--muted-foreground)]">{m.user.designation ?? m.user.email}</p></div>
              </div>
            ))}
          </div>
        </CardContent></Card>
        <div className="lg:col-span-2">
          <h3 className="mb-3 font-semibold">Team Tasks <span className="text-sm font-normal text-[var(--muted-foreground)]">(visible to all members)</span></h3>
          <TaskTable tasks={tasks} />
        </div>
      </div>

      <TeamFormModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={load} initial={{
        id: team.id, name: team.name, description: team.description, managerId: team.manager?.id,
        color: team.color, status: team.status, memberIds: team.members.map((m) => m.user.id),
      }} />
      <TaskFormModal open={taskOpen} onClose={() => setTaskOpen(false)} onSaved={load} defaults={{ teamId: team.id, visibility: "TEAM" }} />
    </div>
  );
}
