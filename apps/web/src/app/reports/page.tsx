'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Card, ProgressBar } from '@/components/ui';
import { api } from '@/lib/api';

export default function ReportsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [delayed, setDelayed] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api('/reports/projects'),
      api('/reports/employees'),
      api('/reports/delayed-tasks'),
      api('/reports/countries'),
    ])
      .then(([p, e, d, c]) => {
        setProjects(p);
        setEmployees(e);
        setDelayed(d);
        setCountries(c);
      })
      .catch((err) => setError(err.message));
  }, []);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="mt-2 muted">Project, employee, delay, and country analytics.</p>
        </div>
        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}

        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl">Project Report</h3>
            <div className="mt-4 space-y-4">
              {projects.map((p) => (
                <div key={p.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{p.name}</span>
                    <span className="muted">{p.progress}%</span>
                  </div>
                  <ProgressBar value={p.progress} />
                  <p className="mt-1 text-xs muted">
                    {p.completedTasks}/{p.totalTasks} done · {p.overdueTasks} overdue · {p.country}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Employee Performance</h3>
            <div className="mt-4 space-y-3">
              {employees.map((e) => (
                <div key={e.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{e.name}</span>
                    <span>{e.completionRate}%</span>
                  </div>
                  <p className="mt-1 muted">
                    {e.completedTasks}/{e.totalTasks} tasks · {e.actualHours}h · {e.department || '—'}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Delayed Tasks</h3>
            <div className="mt-4 space-y-3">
              {delayed.map((t) => (
                <div key={t.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                  <p className="font-medium">{t.title}</p>
                  <p className="mt-1 muted">{t.project?.name} · {t.assignee?.name || 'Unassigned'}</p>
                </div>
              ))}
              {!delayed.length ? <p className="text-sm muted">No delayed tasks</p> : null}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Country-wise Report</h3>
            <div className="mt-4 space-y-3">
              {countries.map((c) => (
                <div key={c.country} className="flex items-center justify-between rounded-xl border border-[var(--line)] p-3 text-sm">
                  <span>{c.country}</span>
                  <span className="muted">{c.projects} projects · {c.avgProgress}% avg</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
