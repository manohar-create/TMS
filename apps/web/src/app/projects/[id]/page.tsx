'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { Badge, Card, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, statusColor } from '@/lib/utils';

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [project, setProject] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/projects/${id}`)
      .then(setProject)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <AppShell>
      {!project && !error ? <p className="muted">Loading project…</p> : null}
      {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
      {project ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm muted">{project.code}</p>
              <h1 className="page-title mt-1">{project.name}</h1>
              <p className="mt-2 muted">
                {project.client} · {project.country} · Manager {project.manager?.name || '—'}
              </p>
            </div>
            <div className="flex gap-2">
              <Badge className={statusColor(project.status)}>{project.status}</Badge>
              <Badge className={statusColor(project.priority)}>{project.priority}</Badge>
            </div>
          </div>

          <Card>
            <div className="mb-2 flex justify-between text-sm">
              <span>Project Progress</span>
              <span>{project.progress}%</span>
            </div>
            <ProgressBar value={project.progress} />
            <p className="mt-3 text-sm muted">
              Automatically calculated from completed tasks / total tasks × 100
            </p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <h3 className="font-display text-xl">Details</h3>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-4"><dt className="muted">Customer</dt><dd>{project.customerName || '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="muted">Type</dt><dd>{project.type || '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="muted">Budget</dt><dd>{project.budget ? `${project.currency} ${project.budget}` : '—'}</dd></div>
                <div className="flex justify-between gap-4"><dt className="muted">Dates</dt><dd>{formatDate(project.startDate)} → {formatDate(project.endDate)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="muted">Location</dt><dd>{[project.city, project.state, project.country].filter(Boolean).join(', ') || '—'}</dd></div>
              </dl>
            </Card>

            <Card>
              <h3 className="font-display text-xl">Entities</h3>
              <div className="mt-4 space-y-2">
                {project.entities?.map((e: any) => (
                  <Link key={e.id} href="/entities" className="block rounded-xl border border-[var(--line)] px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
                    {e.name} <span className="muted">({e.code})</span>
                  </Link>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="font-display text-xl">Team Visibility</h3>
              <div className="mt-4 space-y-2">
                {project.members?.map((m: any) => (
                  <div key={m.id} className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                    {m.user.name}
                    <span className="ml-2 muted">{m.user.department || m.user.role}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl">Modules & Tags</h3>
              <Link href={`/tasks?projectId=${project.id}`} className="btn-ghost">
                View tasks
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(project.modulesIncluded || []).map((m: string) => (
                <span key={m} className="chip">{m}</span>
              ))}
              {(project.tags || []).map((t: string) => (
                <span key={t} className="chip">{t}</span>
              ))}
            </div>
            {project.description ? <p className="mt-4 text-sm muted">{project.description}</p> : null}
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
