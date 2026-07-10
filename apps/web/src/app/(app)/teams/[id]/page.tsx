'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UserAvatar } from '@/components/shared/user-avatar';
import { TaskRow } from '@/components/tasks/task-row';
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog';
import type { Task, Team } from '@/lib/types';

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: team, isLoading } = useQuery<Team>({
    queryKey: ['team', id],
    queryFn: async () => (await api.get(`/teams/${id}`)).data,
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ['tasks', { teamId: id }],
    queryFn: async () => (await api.get('/tasks', { params: { teamId: id, view: 'team' } })).data,
    enabled: !!id,
  });

  if (isLoading || !team) {
    return <Skeleton className="h-64" />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white" style={{ backgroundColor: team.color ?? '#6366f1' }}>
              {team.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold">{team.name}</h1>
              <p className="text-sm text-muted-foreground">{team.description}</p>
            </div>
          </div>
          <CreateTaskDialog />
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="space-y-3 p-5">
            <p className="text-sm font-semibold">Members ({team.members.length})</p>
            <div className="space-y-2">
              {team.members.map((m) => (
                <div key={m.id} className="flex items-center gap-2">
                  <UserAvatar name={m.user.name} imageUrl={m.user.profilePictureUrl} />
                  <div>
                    <p className="text-sm font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted-foreground">{m.user.role.replace('_', ' ')}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2 lg:col-span-2">
          <p className="text-sm font-semibold">Team Tasks — visible to everyone above</p>
          {!tasks?.length ? (
            <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              No team tasks yet. Anyone on this team can create one.
            </div>
          ) : (
            tasks.map((task) => <TaskRow key={task.id} task={task} />)
          )}
        </div>
      </div>
    </div>
  );
}
