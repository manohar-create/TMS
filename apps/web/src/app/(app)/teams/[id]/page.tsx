'use client';

import { ArrowLeft, Loader2, Pencil, Plus, UsersRound } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TeamFormDialog } from '@/components/teams/team-form';
import { TaskBoard } from '@/components/tasks/task-board';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { TaskTable } from '@/components/tasks/task-table';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isLeadOrAbove } = useAuth();
  const [team, setTeam] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  const load = useCallback(() => {
    api(`/teams/${id}`).then(setTeam).catch((e) => {
      toast.error(e.message);
      router.push('/teams');
    });
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  if (!team) {
    return <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: team.color }}>
          <UsersRound className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{team.name}</h1>
            <Badge className="bg-secondary text-secondary-foreground">{team.status}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {team.members.length} members · Manager: {team.manager?.name ?? '—'}
            {team.project && <> · Project: {team.project.name}</>}
          </p>
        </div>
        {isLeadOrAbove && <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>}
      </div>

      {team.description && <p className="text-sm text-muted-foreground">{team.description}</p>}

      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">Team Tasks ({team.tasks.length})</TabsTrigger>
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-3">
          <p className="text-xs text-muted-foreground">
            Any member can create tasks here — they are visible to all {team.members.length} team members.
          </p>
          <Button size="sm" onClick={() => setTaskOpen(true)}><Plus /> New team task</Button>
          <TaskTable tasks={team.tasks} />
        </TabsContent>

        <TabsContent value="board">
          <TaskBoard tasks={team.tasks} onChanged={load} />
        </TabsContent>

        <TabsContent value="members">
          <Card>
            <CardHeader><CardTitle className="text-sm">Members ({team.members.length})</CardTitle></CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {team.members.map((m: any) => (
                <div key={m.id} className="flex items-center gap-3 rounded-lg border p-3">
                  <Avatar name={m.user.name} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{m.user.name} {m.isLead && <Badge className="ml-1 bg-accent text-accent-foreground">Lead</Badge>}</span>
                    <span className="block truncate text-xs text-muted-foreground">{m.user.designation ?? m.user.email}</span>
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <TeamFormDialog open={editOpen} onOpenChange={setEditOpen} onSaved={load} team={team} />
      <TaskFormDialog open={taskOpen} onOpenChange={setTaskOpen} onSaved={load} defaults={{ teamId: id }} />
    </div>
  );
}
