'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Calendar, DollarSign, Flag, MapPin, Trash2 } from 'lucide-react';
import { api, getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StatusBadge } from '@/components/shared/status-badge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CreateEntityDialog } from '@/components/projects/create-entity-dialog';
import { CreateMilestoneDialog } from '@/components/projects/create-milestone-dialog';
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog';
import { TaskRow } from '@/components/tasks/task-row';
import { toast } from '@/components/ui/toast-store';
import type { Project, Task } from '@/lib/types';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useQuery<Project>({
    queryKey: ['project', id],
    queryFn: async () => (await api.get(`/projects/${id}`)).data,
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ['tasks', { projectId: id }],
    queryFn: async () => (await api.get('/tasks', { params: { projectId: id } })).data,
    enabled: !!id,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => api.delete(`/projects/${id}`),
    onSuccess: () => {
      toast({ title: 'Project deleted', variant: 'success' });
      window.location.href = '/projects';
    },
    onError: (err) => toast({ title: 'Could not delete project', description: getApiErrorMessage(err), variant: 'destructive' }),
  });

  if (isLoading || !project) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  const canManage = user && (user.role === 'SUPER_ADMIN' || user.role === 'MANAGER');
  const canDelete = user?.role === 'SUPER_ADMIN';

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-xl font-bold text-white"
              style={{ backgroundColor: project.color ?? '#6366f1' }}
            >
              {project.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold">{project.name}</h1>
                <span className="text-sm text-muted-foreground">{project.code}</span>
                <StatusBadge status={project.status} />
                <PriorityBadge priority={project.priority} />
              </div>
              {project.description && <p className="mt-1 max-w-xl text-sm text-muted-foreground">{project.description}</p>}
              <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {project.client && (
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" /> {project.client}
                  </span>
                )}
                {project.country && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {[project.city, project.state, project.country].filter(Boolean).join(', ')}
                  </span>
                )}
                {(project.startDate || project.endDate) && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {formatDate(project.startDate)} → {formatDate(project.endDate)}
                  </span>
                )}
                {project.budget && (
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5" /> {project.currency} {Number(project.budget).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="w-40">
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-semibold">{project.progressPercent}%</span>
              </div>
              <Progress value={project.progressPercent} />
            </div>
            {canDelete && (
              <Button variant="outline" size="sm" className="text-destructive" onClick={() => deleteMutation.mutate()}>
                <Trash2 className="h-3.5 w-3.5" /> Delete Project
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="entities">Entities ({project.entities?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasks?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="team">Team & Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent className="space-y-4 p-5">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Modules Included</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.modulesIncluded.length ? (
                      project.modulesIncluded.map((m) => <Badge key={m} variant="secondary">{m}</Badge>)
                    ) : (
                      <p className="text-sm text-muted-foreground">None specified.</p>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Tags</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.tags.length ? (
                      project.tags.map((t) => <Badge key={t} variant="outline">{t}</Badge>)
                    ) : (
                      <p className="text-sm text-muted-foreground">No tags.</p>
                    )}
                  </div>
                </div>
                {project.notes && (
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Notes</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm">{project.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-3 p-5">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Project Manager</p>
                {project.projectManager ? (
                  <div className="flex items-center gap-2">
                    <UserAvatar name={project.projectManager.name} imageUrl={project.projectManager.profilePictureUrl} />
                    <span className="text-sm font-medium">{project.projectManager.name}</span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not assigned.</p>
                )}
                <div className="flex items-center gap-1.5 pt-2 text-xs text-muted-foreground">
                  <Flag className="h-3.5 w-3.5" /> {project._count?.tasks ?? 0} total tasks
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="entities">
          <div className="mb-3 flex justify-end">{canManage && <CreateEntityDialog projectId={project.id} />}</div>
          {!project.entities?.length ? (
            <EmptyState text="No entities yet. Add country/regional entities to this project." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {project.entities.map((entity) => (
                <Card key={entity.id}>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{entity.name}</p>
                      <Badge variant="outline">{entity.code}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {[entity.country, entity.currency, entity.timezone].filter(Boolean).join(' · ') || 'No details set'}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <StatusBadge status={entity.status} />
                      <span>{entity._count?.tasks ?? 0} tasks</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="tasks">
          <div className="mb-3 flex justify-end">
            {canManage && <CreateTaskDialog defaultProjectId={project.id} />}
          </div>
          {!tasks?.length ? (
            <EmptyState text="No tasks yet for this project." />
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="milestones">
          <div className="mb-3 flex justify-end">{canManage && <CreateMilestoneDialog projectId={project.id} />}</div>
          {!project.milestones?.length ? (
            <EmptyState text="No milestones yet." />
          ) : (
            <div className="space-y-2">
              {project.milestones.map((m) => (
                <Card key={m.id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{m.name}</p>
                      {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground">{formatDate(m.dueDate)}</span>
                      <StatusBadge status={m.status} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="team">
          <ProjectTeamTab project={project} canManage={!!canManage} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{text}</div>;
}

function ProjectTeamTab({ project, canManage }: { project: Project; canManage: boolean }) {
  const queryClient = useQueryClient();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const permMutation = useMutation({
    mutationFn: async ({ userId, permissions }: { userId: string; permissions: Record<string, boolean> }) =>
      api.patch(`/projects/${project.id}/permissions`, { userId, permissions }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project', project.id] }),
  });

  return (
    <div className="space-y-4">
      {project.teamAccess && project.teamAccess.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {project.teamAccess.map((ta) => (
            <Badge key={ta.team.id} style={{ backgroundColor: `${ta.team.color}22`, color: ta.team.color ?? undefined }} className="border-transparent">
              {ta.team.name}
            </Badge>
          ))}
        </div>
      )}
      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3">Member</th>
                <th className="p-3">Role</th>
                <th className="p-3">View</th>
                <th className="p-3">Edit</th>
                <th className="p-3">Create Tasks</th>
                <th className="p-3">Upload Files</th>
                <th className="p-3">Approve Tasks</th>
              </tr>
            </thead>
            <tbody>
              {project.members?.map((m) => (
                <tr key={m.id} className="border-b border-border/60 last:border-none">
                  <td className="flex items-center gap-2 p-3">
                    <UserAvatar name={m.user.name} imageUrl={m.user.profilePictureUrl} /> {m.user.name}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">{m.user.role.replace('_', ' ')}</td>
                  {(['canView', 'canEdit', 'canCreateTasks', 'canUploadFiles', 'canApproveTasks'] as const).map((key) => (
                    <td key={key} className="p-3">
                      <input
                        type="checkbox"
                        disabled={!canManage}
                        defaultChecked={(m as any)[key] ?? key === 'canView'}
                        onChange={(e) =>
                          permMutation.mutate({ userId: m.userId, permissions: { [key]: e.target.checked } })
                        }
                        className="h-4 w-4 rounded accent-primary"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
