"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Users2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/tags";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { TeamFormModal } from "@/components/teams/team-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";

interface TeamRow {
  id: string; name: string; description?: string | null; status: string; color?: string | null;
  manager?: { name: string; profilePicture?: string | null } | null;
  members: { user: { id: string; name: string; profilePicture?: string | null } }[];
  _count: { tasks: number };
}

export default function TeamsPage() {
  const user = useCurrentUser();
  const [teams, setTeams] = React.useState<TeamRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try { setTeams(await api.get<TeamRow[]>("/api/teams")); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title="Teams" description="Collaborate with shared team tasks visible to all members."
        actions={can(user.role, "team:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Team</Button>} />

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : teams.length === 0 ? (
        <EmptyState icon={Users2} title="No teams yet" description="Create a team so members can share and collaborate on tasks."
          action={can(user.role, "team:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Team</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => (
            <Link key={t.id} href={`/teams/${t.id}`}>
              <Card className="h-full transition hover:shadow-md"><CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg text-white" style={{ background: t.color ?? "#0ea5e9" }}><Users2 className="h-5 w-5" /></div>
                    <div><p className="font-semibold">{t.name}</p><p className="text-xs text-[var(--muted-foreground)]">{t.members.length} members · {t._count.tasks} tasks</p></div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
                {t.description && <p className="mt-3 line-clamp-2 text-sm text-[var(--muted-foreground)]">{t.description}</p>}
                <div className="mt-4 flex -space-x-2">
                  {t.members.slice(0, 6).map((m) => <Avatar key={m.user.id} name={m.user.name} src={m.user.profilePicture} size={28} className="ring-2 ring-[var(--card)]" />)}
                  {t.members.length > 6 && <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--muted)] text-xs ring-2 ring-[var(--card)]">+{t.members.length - 6}</div>}
                </div>
              </CardContent></Card>
            </Link>
          ))}
        </div>
      )}

      <TeamFormModal open={open} onClose={() => setOpen(false)} onSaved={load} />
    </div>
  );
}
