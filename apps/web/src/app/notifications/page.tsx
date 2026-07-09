'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Card } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState('');

  async function load() {
    setItems(await api('/notifications'));
  }

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  async function markAll() {
    await api('/notifications/read-all', { method: 'POST' });
    await load();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="page-title">Notifications</h1>
            <p className="mt-2 muted">In-app alerts for assignments, comments, and approvals.</p>
          </div>
          <button className="btn-ghost" onClick={markAll}>
            Mark all read
          </button>
        </div>
        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} className={n.read ? 'opacity-70' : ''}>
              <p className="font-medium">{n.title}</p>
              <p className="mt-1 text-sm muted">{n.message}</p>
              <p className="mt-2 text-xs muted">{formatDateTime(n.createdAt)}</p>
            </Card>
          ))}
          {!items.length ? <Card><p className="muted">No notifications</p></Card> : null}
        </div>
      </div>
    </AppShell>
  );
}
