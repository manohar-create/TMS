'use client';

import { Plus, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { TeamFormDialog } from '@/components/teams/team-form';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/utils';

export default function TeamsPage() {
  const { isManager } = useAuth();
  const [teams, setTeams] = useState<any[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(() => {
    api('/teams').then(setTeams).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground">
            Team tasks are visible to every member of the team
          </p>
        </div>
        {isManager && <Button onClick={() => setCreateOpen(true)}><Plus /> New Team</Button>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {teams.map((t) => (
          <Link key={t.id} href={`/teams/${t.id}`}>
            <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2.5 font-semibold">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg text-white" style={{ backgroundColor: t.color }}>
                      <UsersRound size={18} />
                    </span>
                    {t.name}
                  </span>
                  <Badge className="bg-secondary text-secondary-foreground">{t.status}</Badge>
                </div>
                {t.description && <p className="line-clamp-2 text-sm text-muted-foreground">{t.description}</p>}
                <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                  <span>Manager: <b className="text-foreground">{t.manager?.name ?? '—'}</b></span>
                  <span>{t._count.tasks} team tasks</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {t.members.slice(0, 6).map((m: any) => (
                      <Avatar key={m.id} name={m.user.name} size="sm" className="ring-2 ring-card" />
                    ))}
                    {t.members.length > 6 && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[10px] font-semibold ring-2 ring-card">
                        +{t.members.length - 6}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-muted-foreground">Created {formatDate(t.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
        {teams.length === 0 && (
          <Card className="sm:col-span-2 xl:col-span-3">
            <CardContent className="py-16 text-center text-muted-foreground">No teams yet.</CardContent>
          </Card>
        )}
      </div>

      <TeamFormDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={load} />
    </div>
  );
}
