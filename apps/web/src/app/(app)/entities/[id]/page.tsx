'use client';

import { ArrowLeft, Building2, Download, FileText, Loader2, Paperclip, Pencil, Plus } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { EntityFormDialog } from '@/components/entities/entity-form';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { TaskTable } from '@/components/tasks/task-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api, uploadFile } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/utils';

export default function EntityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isLeadOrAbove } = useAuth();
  const [entity, setEntity] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    api(`/entities/${id}`).then(setEntity).catch((e) => {
      toast.error(e.message);
      router.push('/entities');
    });
  }, [id, router]);

  useEffect(() => { load(); }, [load]);

  if (!entity) {
    return <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-muted-foreground" /></div>;
  }

  const upload = async (file: File) => {
    try {
      await uploadFile(file, { entityId: id });
      toast.success('File uploaded');
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft /></Button>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
          <Building2 className="h-5 w-5 text-accent-foreground" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{entity.name}</h1>
            <Badge className="bg-secondary text-secondary-foreground">{entity.status.replace('_', ' ')}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {entity.code} · <Link href={`/projects/${entity.project.id}`} className="hover:underline">{entity.project.name}</Link>
          </p>
        </div>
        {isLeadOrAbove && <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>}
      </div>

      <Card>
        <CardContent className="grid grid-cols-2 gap-3 p-5 text-sm sm:grid-cols-4">
          <Info label="Country" value={entity.country} />
          <Info label="Time zone" value={entity.timezone} />
          <Info label="Currency" value={entity.currency} />
          <Info label="Language" value={entity.language} />
          <Info label="Start" value={formatDate(entity.startDate)} />
          <Info label="End" value={formatDate(entity.endDate)} />
          <Info label="Owner" value={entity.owner?.name} />
          <Info label="Notes" value={entity.notes} />
          {entity.description && (
            <p className="col-span-2 whitespace-pre-wrap text-muted-foreground sm:col-span-4">{entity.description}</p>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Tasks ({entity.tasks.length})</h2>
        <Button size="sm" onClick={() => setTaskOpen(true)}><Plus /> Add task</Button>
      </div>
      <TaskTable tasks={entity.tasks} />

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Files ({entity.attachments.length})</CardTitle>
          <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}><Paperclip /> Upload</Button>
          <input ref={fileRef} type="file" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          {entity.attachments.length === 0 && <p className="text-sm text-muted-foreground">No files yet.</p>}
          {entity.attachments.map((a: any) => (
            <div key={a.id} className="flex items-center gap-2 rounded-lg border p-2.5 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{a.originalName}</span>
                <span className="block text-xs text-muted-foreground">v{a.version} · {(a.size / 1024).toFixed(0)} KB · {a.uploadedBy.name}</span>
              </span>
              <a href={a.url} download={a.originalName} className="rounded p-1 hover:bg-accent"><Download className="h-4 w-4" /></a>
            </div>
          ))}
        </CardContent>
      </Card>

      <EntityFormDialog open={editOpen} onOpenChange={setEditOpen} onSaved={load} entity={entity} />
      <TaskFormDialog
        open={taskOpen} onOpenChange={setTaskOpen} onSaved={load}
        defaults={{ projectId: entity.projectId, entityId: id }}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{value || '—'}</p>
    </div>
  );
}
