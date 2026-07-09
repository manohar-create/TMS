'use client';

import { Building2, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { EntityFormDialog } from '@/components/entities/entity-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/utils';

export default function EntitiesPage() {
  const { isLeadOrAbove } = useAuth();
  const [entities, setEntities] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (projectId) qs.set('projectId', projectId);
    api(`/entities?${qs}`).then(setEntities).catch(() => {});
  }, [search, projectId]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => { api('/projects').then(setProjects).catch(() => {}); }, []);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Entities</h1>
          <p className="text-sm text-muted-foreground">
            Legal entities / country rollouts under each project
          </p>
        </div>
        {isLeadOrAbove && <Button onClick={() => setCreateOpen(true)}><Plus /> New Entity</Button>}
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search entities…"
            className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Select className="w-48" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {entities.map((en) => (
          <Link key={en.id} href={`/entities/${en.id}`}>
            <Card className="h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-semibold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent">
                      <Building2 className="h-4 w-4 text-accent-foreground" />
                    </span>
                    {en.name}
                  </span>
                  <Badge className="bg-secondary text-secondary-foreground">{en.status.replace('_', ' ')}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {en.code} · {en.country ?? '—'} · {en.timezone ?? ''} {en.currency ? `· ${en.currency}` : ''}
                </p>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: en.project?.color }} />
                  <span className="truncate text-muted-foreground">{en.project?.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {en._count.tasks} tasks · {formatDate(en.startDate)} → {formatDate(en.endDate)} · Owner: {en.owner?.name ?? '—'}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
        {entities.length === 0 && (
          <Card className="sm:col-span-2 xl:col-span-3">
            <CardContent className="py-16 text-center text-muted-foreground">No entities found.</CardContent>
          </Card>
        )}
      </div>

      <EntityFormDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={load} />
    </div>
  );
}
