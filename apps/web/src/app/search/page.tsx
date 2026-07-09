'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { Card } from '@/components/ui';
import { api } from '@/lib/api';

export default function SearchPage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState('');

  async function onSearch(value: string) {
    setQ(value);
    if (!value.trim()) {
      setResults(null);
      return;
    }
    try {
      setResults(await api(`/search?q=${encodeURIComponent(value)}`));
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Global Search</h1>
          <p className="mt-2 muted">Search projects, tasks, employees, entities, and countries.</p>
        </div>
        <input
          className="input max-w-2xl text-base"
          placeholder="Search everything…"
          value={q}
          onChange={(e) => onSearch(e.target.value)}
        />
        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
        {results ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h3 className="font-display text-xl">Projects</h3>
              <div className="mt-3 space-y-2">
                {results.projects.map((p: any) => (
                  <Link key={p.id} href={`/projects/${p.id}`} className="block rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                    {p.name} <span className="muted">({p.code})</span>
                  </Link>
                ))}
                {!results.projects.length ? <p className="text-sm muted">No projects</p> : null}
              </div>
            </Card>
            <Card>
              <h3 className="font-display text-xl">Tasks</h3>
              <div className="mt-3 space-y-2">
                {results.tasks.map((t: any) => (
                  <Link key={t.id} href={`/tasks/${t.id}`} className="block rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                    {t.taskNumber} · {t.title}
                  </Link>
                ))}
                {!results.tasks.length ? <p className="text-sm muted">No tasks</p> : null}
              </div>
            </Card>
            <Card>
              <h3 className="font-display text-xl">Employees</h3>
              <div className="mt-3 space-y-2">
                {results.employees.map((u: any) => (
                  <div key={u.id} className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                    {u.name} <span className="muted">{u.email}</span>
                  </div>
                ))}
                {!results.employees.length ? <p className="text-sm muted">No employees</p> : null}
              </div>
            </Card>
            <Card>
              <h3 className="font-display text-xl">Entities & Countries</h3>
              <div className="mt-3 space-y-2">
                {results.entities.map((e: any) => (
                  <div key={e.id} className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                    {e.name} · {e.country}
                  </div>
                ))}
                {results.countries.map((c: string) => (
                  <div key={c} className="chip">{c}</div>
                ))}
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
