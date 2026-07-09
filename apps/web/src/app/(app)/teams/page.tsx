'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ListChecks } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/shared/user-avatar';
import { CreateTeamDialog } from '@/components/teams/create-team-dialog';
import type { Team } from '@/lib/types';

export default function TeamsPage() {
  const { user } = useAuth();
  const { data: teams, isLoading } = useQuery<Team[]>({
    queryKey: ['teams'],
    queryFn: async () => (await api.get('/teams')).data,
  });

  const canCreate = user && ['SUPER_ADMIN', 'MANAGER'].includes(user.role);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Teams</h1>
          <p className="text-sm text-muted-foreground">Shared workspaces where every task is visible to the whole team.</p>
        </div>
        {canCreate && <CreateTeamDialog />}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : !teams?.length ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No teams yet.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link key={team.id} href={`/teams/${team.id}`}>
              <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ backgroundColor: team.color ?? '#6366f1' }}>
                      {team.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold">{team.name}</p>
                      {team.manager && <p className="text-xs text-muted-foreground">Managed by {team.manager.name}</p>}
                    </div>
                  </div>
                  {team.description && <p className="line-clamp-2 text-sm text-muted-foreground">{team.description}</p>}
                  <div className="flex items-center justify-between border-t border-border/60 pt-3">
                    <div className="flex -space-x-2">
                      {team.members.slice(0, 5).map((m) => (
                        <UserAvatar key={m.id} name={m.user.name} imageUrl={m.user.profilePictureUrl} className="border-2 border-card" />
                      ))}
                      {team.members.length > 5 && (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-semibold">
                          +{team.members.length - 5}
                        </div>
                      )}
                    </div>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ListChecks className="h-3.5 w-3.5" /> {team._count?.tasks ?? 0} tasks
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
