'use client';

import { Building2, ClipboardList, Plus, Search, Users } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/select';
import { ProjectFormDialog } from '@/components/projects/project-form';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { PROJECT_STATUSES, PROJECT_STATUS_COLORS, PRIORITY_COLORS } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

function ProjectsView() {
  const { isManager } = useAuth();
  const params = useSearchParams();
  const [projects, setProjects] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(params.get('status') ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (status) qs.set('status', status);
    api(`/projects?${qs}`).then((data) => { setProjects(data); setLoading(false); }).catch(() => setLoading(false));
  }, [search, status]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">{projects.length} projects</p>
        </div>
        {isManager && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> New Project
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects…"
            className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Select className="w-40" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : projects.length === 0 ? (
        <Card><CardContent className="py-16 text-center text-muted-foreground">
          No projects found.{isManager && ' Click "New Project" to create one.'}
        </CardContent></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white"
                        style={{ backgroundColor: p.color ?? '#6366f1' }}
                      >
                        {p.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold leading-tight">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.code} · {p.country ?? '—'}</p>
                      </div>
                    </div>
                    <Badge className={PROJECT_STATUS_COLORS[p.status]}>{p.status.replace('_', ' ')}</Badge>
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                      <span>Progress</span><span className="font-medium text-foreground">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} color={p.color} />
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><ClipboardList className="h-3.5 w-3.5" /> {p._count.tasks} tasks</span>
                    <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" /> {p._count.entities} entities</span>
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {p.members.length}</span>
                  </div>

                  <div className="flex items-center justify-between border-t pt-3">
                    <div className="flex -space-x-2">
                      {p.members.slice(0, 5).map((m: any) => (
                        <Avatar key={m.id} name={m.user.name} size="sm" className="ring-2 ring-card" />
                      ))}
                      {p.members.length > 5 && (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-[10px] font-semibold ring-2 ring-card">
                          +{p.members.length - 5}
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge className={PRIORITY_COLORS[p.priority]}>{p.priority}</Badge>
                      <p className="mt-1 text-[11px] text-muted-foreground">Due {formatDate(p.endDate)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <ProjectFormDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={load} />
    </div>
  );
}

export default function ProjectsPage() {
  return <Suspense><ProjectsView /></Suspense>;
}
