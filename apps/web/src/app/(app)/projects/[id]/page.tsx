'use client';

import {
  ArrowLeft, Building2, Download, FileText, Flag, Loader2, Paperclip,
  Pencil, Plus, Trash2, Users,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ProjectFormDialog } from '@/components/projects/project-form';
import { TaskBoard } from '@/components/tasks/task-board';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { TaskTable } from '@/components/tasks/task-table';
import { TaskTimeline } from '@/components/tasks/task-timeline';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api, uploadFile } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { PROJECT_STATUS_COLORS, PRIORITY_COLORS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';
import { EntityFormDialog } from '@/components/entities/entity-form';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isManager, isLeadOrAbove } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [entityOpen, setEntityOpen] = useState(false);
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api(`/projects/${id}`).then(setProject).catch((e) => {
      toast.error(e.message);
      router.push('/projects');
    });
    api(`/tasks?projectId=${id}`).then(setTasks).catch(() => {});
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  if (!project) {
    return <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-muted-foreground" /></div>;
  }

  const removeProject = async () => {
    if (!confirm(`Delete project "${project.name}" and all its data? This cannot be undone.`)) return;
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      toast.success('Project deleted');
      router.push('/projects');
    } catch (e: any) { toast.error(e.message); }
  };

  const upload = async (file: File) => {
    try {
      await uploadFile(file, { projectId: id });
      toast.success('File uploaded');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const toggleMilestone = async (m: any) => {
    await api(`/projects/milestones/${m.id}`, { method: 'PATCH', json: { completed: !m.completed } });
    load();
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl text-base font-bold text-white"
          style={{ backgroundColor: project.color ?? '#6366f1' }}
        >
          {project.name.slice(0, 2).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{project.name}</h1>
            <Badge className={PROJECT_STATUS_COLORS[project.status]}>{project.status.replace('_', ' ')}</Badge>
            <Badge className={PRIORITY_COLORS[project.priority]}>{project.priority}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {project.code} · {project.client ?? project.customerName ?? '—'} · {[project.city, project.country].filter(Boolean).join(', ')}
          </p>
        </div>
        {isLeadOrAbove && (
          <>
            <Button variant="outline" onClick={() => setPermissionsOpen(true)}><Users /> Members</Button>
            <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>
          </>
        )}
        {user?.role === 'SUPER_ADMIN' && (
          <Button variant="destructive" size="icon" onClick={removeProject} title="Delete project"><Trash2 /></Button>
        )}
      </div>

      {/* Summary strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Progress (auto: completed / total tasks)</p>
          <div className="mt-2 flex items-center gap-3">
            <Progress value={project.progress} color={project.color} className="h-2.5" />
            <span className="text-lg font-bold">{project.progress}%</span>
          </div>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Timeline</p>
          <p className="mt-1 font-semibold">{formatDate(project.startDate)} → {formatDate(project.endDate)}</p>
          <p className="text-xs text-muted-foreground">Manager: {project.manager?.name ?? '—'}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Budget</p>
          <p className="mt-1 font-semibold">
            {project.budget ? `${Number(project.budget).toLocaleString()} ${project.currency}` : '—'}
          </p>
          <p className="text-xs text-muted-foreground">Type: {project.type ?? '—'}</p>
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <p className="text-xs text-muted-foreground">Scope</p>
          <p className="mt-1 font-semibold">{project._count.tasks} tasks · {project._count.entities} entities</p>
          <p className="truncate text-xs text-muted-foreground">
            Modules: {project.modulesIncluded.join(', ') || '—'}
          </p>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="tasks">
        <TabsList className="flex-wrap">
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="board">Board</TabsTrigger>
          <TabsTrigger value="timeline">Gantt</TabsTrigger>
          <TabsTrigger value="entities">Entities ({project.entities.length})</TabsTrigger>
          <TabsTrigger value="milestones">Milestones ({project.milestones.length})</TabsTrigger>
          <TabsTrigger value="files">Files ({project.attachments.length})</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-3">
          <Button size="sm" onClick={() => setTaskOpen(true)}><Plus /> Add task</Button>
          <TaskTable tasks={tasks} />
        </TabsContent>

        <TabsContent value="board">
          <TaskBoard tasks={tasks} onChanged={load} />
        </TabsContent>

        <TabsContent value="timeline">
          <TaskTimeline tasks={tasks} />
        </TabsContent>

        <TabsContent value="entities" className="space-y-3">
          {isLeadOrAbove && <Button size="sm" onClick={() => setEntityOpen(true)}><Plus /> Add entity</Button>}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {project.entities.map((en: any) => (
              <Link key={en.id} href={`/entities/${en.id}`}>
                <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <CardContent className="space-y-2 p-4">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 font-semibold"><Building2 className="h-4 w-4 text-muted-foreground" /> {en.name}</span>
                      <Badge className="bg-secondary text-secondary-foreground">{en.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {en.code} · {en.country ?? '—'} · {en.currency ?? ''}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {en._count.tasks} tasks · Owner: {en.owner?.name ?? '—'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
            {project.entities.length === 0 && <p className="text-sm text-muted-foreground">No entities yet.</p>}
          </div>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-3">
          {isLeadOrAbove && <Button size="sm" onClick={() => setMilestoneOpen(true)}><Plus /> Add milestone</Button>}
          <div className="space-y-2">
            {project.milestones.map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 rounded-lg border bg-card p-3">
                <button onClick={() => toggleMilestone(m)} title="Toggle complete">
                  <Flag className={m.completed ? 'h-4 w-4 text-emerald-500' : 'h-4 w-4 text-muted-foreground'} />
                </button>
                <span className="min-w-0 flex-1">
                  <span className={`block font-medium ${m.completed ? 'text-muted-foreground line-through' : ''}`}>{m.name}</span>
                  {m.description && <span className="block text-xs text-muted-foreground">{m.description}</span>}
                </span>
                <span className="text-xs text-muted-foreground">{m._count?.tasks ?? 0} tasks</span>
                <span className="text-sm font-medium">{formatDate(m.dueDate)}</span>
              </div>
            ))}
            {project.milestones.length === 0 && <p className="text-sm text-muted-foreground">No milestones yet.</p>}
          </div>
        </TabsContent>

        <TabsContent value="files" className="space-y-3">
          <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}><Paperclip /> Upload file</Button>
          <input ref={fileRef} type="file" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <div className="grid gap-2 sm:grid-cols-2">
            {project.attachments.map((a: any) => (
              <div key={a.id} className="flex items-center gap-2 rounded-lg border bg-card p-3 text-sm">
                <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.originalName}</span>
                  <span className="block text-xs text-muted-foreground">
                    v{a.version} · {(a.size / 1024).toFixed(0)} KB · {a.uploadedBy.name} · {formatDate(a.createdAt)}
                  </span>
                </span>
                <a href={a.url} download={a.originalName} className="rounded p-1 hover:bg-accent"><Download className="h-4 w-4" /></a>
              </div>
            ))}
            {project.attachments.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
          </div>
        </TabsContent>

        <TabsContent value="about">
          <Card>
            <CardContent className="space-y-4 p-5 text-sm">
              {project.description && <p className="whitespace-pre-wrap">{project.description}</p>}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <About label="Customer" value={project.customerName} />
                <About label="Client" value={project.client} />
                <About label="Country" value={project.country} />
                <About label="State" value={project.state} />
                <About label="City" value={project.city} />
                <About label="Departments" value={project.departments.join(', ')} />
                <About label="Tags" value={project.tags.map((t: string) => `#${t}`).join(' ')} />
                <About label="Notes" value={project.notes} />
              </div>
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Team ({project.members.length})</p>
                <div className="flex flex-wrap gap-2">
                  {project.members.map((m: any) => (
                    <span key={m.id} className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm">
                      <Avatar name={m.user.name} size="sm" />
                      {m.user.name}
                      <span className="text-xs text-muted-foreground">{m.user.department ?? ''}</span>
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} onSaved={load} project={project} />
      <TaskFormDialog open={taskOpen} onOpenChange={setTaskOpen} onSaved={load} defaults={{ projectId: id }} />
      <EntityFormDialog open={entityOpen} onOpenChange={setEntityOpen} onSaved={load} projectId={id} />
      <MilestoneDialog open={milestoneOpen} onOpenChange={setMilestoneOpen} onSaved={load} projectId={id} />
      <PermissionsDialog open={permissionsOpen} onOpenChange={setPermissionsOpen} onSaved={load} project={project} />
    </div>
  );
}

function About({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{value || '—'}</p>
    </div>
  );
}

function MilestoneDialog({ open, onOpenChange, onSaved, projectId }: any) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api(`/projects/${projectId}/milestones`, { method: 'POST', json: { name, description, dueDate: dueDate || undefined } });
      toast.success('Milestone created');
      setName(''); setDescription(''); setDueDate('');
      onOpenChange(false);
      onSaved();
    } catch (err: any) { toast.error(err.message); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>New milestone</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div><Label>Name *</Label><Input required value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div><Label>Due date</Label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const PERMS = [
  { key: 'canView', label: 'View' },
  { key: 'canEdit', label: 'Edit' },
  { key: 'canDelete', label: 'Delete' },
  { key: 'canCreate', label: 'Create Tasks' },
  { key: 'canUpload', label: 'Upload Docs' },
  { key: 'canApprove', label: 'Approve' },
] as const;

function PermissionsDialog({ open, onOpenChange, onSaved, project }: any) {
  const [users, setUsers] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    api('/users').then(setUsers).catch(() => {});
    setMembers(project.members.map((m: any) => ({
      userId: m.userId, name: m.user.name,
      canView: m.canView, canEdit: m.canEdit, canDelete: m.canDelete,
      canCreate: m.canCreate, canUpload: m.canUpload, canApprove: m.canApprove,
    })));
  }, [open, project]);

  const addUser = (userId: string) => {
    if (!userId || members.some((m) => m.userId === userId)) return;
    const u = users.find((x) => x.id === userId);
    setMembers([...members, {
      userId, name: u?.name,
      canView: true, canEdit: false, canDelete: false, canCreate: true, canUpload: true, canApprove: false,
    }]);
  };

  const save = async () => {
    setBusy(true);
    try {
      await api(`/projects/${project.id}/members`, { method: 'PUT', json: { members } });
      toast.success('Members & permissions updated');
      onOpenChange(false);
      onSaved();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader><DialogTitle>Project members & permissions</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <select
            className="h-9 w-full rounded-md border bg-card px-3 text-sm"
            value=""
            onChange={(e) => addUser(e.target.value)}
          >
            <option value="">+ Add employee to project…</option>
            {users.filter((u) => !members.some((m) => m.userId === u.id)).map((u) => (
              <option key={u.id} value={u.id}>{u.name} — {u.department ?? u.role}</option>
            ))}
          </select>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">Member</th>
                  {PERMS.map((p) => <th key={p.key} className="px-2 py-2 text-center font-medium">{p.label}</th>)}
                  <th />
                </tr>
              </thead>
              <tbody>
                {members.map((m, idx) => (
                  <tr key={m.userId} className="border-b last:border-0">
                    <td className="px-3 py-2 font-medium">{m.name}</td>
                    {PERMS.map((p) => (
                      <td key={p.key} className="px-2 py-2 text-center">
                        <input
                          type="checkbox" className="accent-[hsl(var(--primary))]"
                          checked={m[p.key]}
                          onChange={(e) => {
                            const next = [...members];
                            next[idx] = { ...m, [p.key]: e.target.checked };
                            setMembers(next);
                          }}
                        />
                      </td>
                    ))}
                    <td className="px-2 py-2">
                      <button onClick={() => setMembers(members.filter((x) => x.userId !== m.userId))} className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={save} disabled={busy}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
