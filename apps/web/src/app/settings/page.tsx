'use client';

import { useEffect, useState } from 'react';
import { DASHBOARD_WIDGETS } from '@tms/shared';
import { AppShell } from '@/components/app-shell';
import { Card } from '@/components/ui';
import { api } from '@/lib/api';

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [widgets, setWidgets] = useState<string[]>([]);
  const [theme, setTheme] = useState('light');
  const [audit, setAudit] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api('/settings').catch(() => null),
      api('/dashboard'),
      api('/audit?limit=20').catch(() => []),
    ])
      .then(([s, d, a]) => {
        setSettings(s);
        setWidgets(d.widgets || []);
        setTheme(d.theme || 'light');
        setAudit(a);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function saveWidgets() {
    await api('/dashboard/widgets', {
      method: 'PATCH',
      json: { widgets, theme },
    });
    localStorage.setItem('tms_theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    setMessage('Dashboard widgets and theme saved');
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="mt-2 muted">
            Roles, widgets, templates, holidays, automations, and audit visibility.
          </p>
        </div>

        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
        {message ? <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-700">{message}</div> : null}

        <Card>
          <h3 className="font-display text-xl">Dashboard Widgets</h3>
          <p className="mt-2 text-sm muted">Enable the cards and charts shown after login.</p>
          <div className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {DASHBOARD_WIDGETS.map((widget) => (
              <label key={widget} className="flex items-center gap-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={widgets.includes(widget)}
                  onChange={(e) =>
                    setWidgets((prev) =>
                      e.target.checked ? [...prev, widget] : prev.filter((w) => w !== widget),
                    )
                  }
                />
                {widget}
              </label>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="label">Theme</span>
              <select className="input" value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <button className="btn-primary" onClick={saveWidgets}>
              Save preferences
            </button>
          </div>
        </Card>

        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl">Roles & Permissions</h3>
            <div className="mt-4 space-y-3 text-sm">
              {settings
                ? Object.entries(settings.roles || {}).map(([role, perms]: any) => (
                    <div key={role} className="rounded-xl border border-[var(--line)] p-3">
                      <p className="font-medium">{role}</p>
                      <p className="mt-1 muted">{Array.isArray(perms) ? perms.join(', ') : String(perms)}</p>
                    </div>
                  ))
                : <p className="muted">Manager/Admin access required for full settings.</p>}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Task Templates</h3>
            <div className="mt-4 space-y-3">
              {(settings?.templates || []).map((t: any) => (
                <div key={t.id} className="rounded-xl border border-[var(--line)] p-3 text-sm">
                  <p className="font-medium">{t.name}</p>
                  <p className="mt-1 muted">{t.description}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Holiday Calendar</h3>
            <div className="mt-4 space-y-2 text-sm">
              {(settings?.holidays || []).map((h: any) => (
                <div key={h.id} className="flex justify-between rounded-xl border border-[var(--line)] px-3 py-2">
                  <span>{h.name}</span>
                  <span className="muted">{new Date(h.date).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h3 className="font-display text-xl">Working Hours</h3>
            <div className="mt-4 space-y-2 text-sm">
              {(settings?.workingHours || []).map((w: any) => (
                <div key={w.id} className="flex justify-between rounded-xl border border-[var(--line)] px-3 py-2">
                  <span>Day {w.dayOfWeek}</span>
                  <span className="muted">
                    {w.startTime} – {w.endTime}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="font-display text-xl">Audit Logs</h3>
          <div className="mt-4 space-y-2 text-sm">
            {audit.map((a) => (
              <div key={a.id} className="rounded-xl border border-[var(--line)] px-3 py-2">
                <p>
                  <span className="font-medium">{a.action}</span> {a.entityType}{' '}
                  <span className="muted">by {a.user?.name || 'system'}</span>
                </p>
                <p className="text-xs muted">{new Date(a.createdAt).toLocaleString()}</p>
              </div>
            ))}
            {!audit.length ? <p className="muted">No audit entries visible for your role.</p> : null}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
