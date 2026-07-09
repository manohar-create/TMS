'use client';

import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Card } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';

export default function CalendarPage() {
  const [events, setEvents] = useState<any>({ tasks: [], milestones: [], holidays: [], deadlines: [] });
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'month' | 'week' | 'day'>('month');

  useEffect(() => {
    api('/calendar')
      .then(setEvents)
      .catch((e) => setError(e.message));
  }, []);

  const all = useMemo(
    () => [...events.tasks, ...events.milestones, ...events.holidays, ...events.deadlines],
    [events],
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Calendar</h1>
            <p className="mt-2 muted">Tasks, milestones, holidays, and project deadlines.</p>
          </div>
          <div className="flex gap-2">
            {(['month', 'week', 'day'] as const).map((m) => (
              <button
                key={m}
                className={`btn-ghost capitalize ${mode === m ? 'bg-[var(--brand-soft)]' : ''}`}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}

        <div className="grid gap-4 lg:grid-cols-2">
          {all.map((event) => (
            <Card key={`${event.type}-${event.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide muted">{event.type.replace('_', ' ')}</p>
                  <h3 className="mt-1 font-display text-xl">{event.title}</h3>
                </div>
                <span className="h-3 w-3 rounded-full" style={{ background: event.color }} />
              </div>
              <p className="mt-3 text-sm muted">
                {formatDate(event.start)}
                {event.end && event.end !== event.start ? ` → ${formatDate(event.end)}` : ''}
              </p>
            </Card>
          ))}
          {!all.length ? <Card><p className="muted">No calendar events in range.</p></Card> : null}
        </div>
      </div>
    </AppShell>
  );
}
