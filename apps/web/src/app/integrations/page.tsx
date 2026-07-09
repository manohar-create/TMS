'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { Card } from '@/components/ui';
import { api } from '@/lib/api';

export default function IntegrationsPage() {
  const [status, setStatus] = useState<any>(null);
  const [emailSuggestions, setEmailSuggestions] = useState<any[]>([]);
  const [teamsSuggestions, setTeamsSuggestions] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const [s, e, t, p] = await Promise.all([
      api('/integrations'),
      api('/integrations/email/suggestions'),
      api('/integrations/teams/suggestions'),
      api('/projects'),
    ]);
    setStatus(s);
    setEmailSuggestions(e);
    setTeamsSuggestions(t);
    setProjects(p);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function connect(provider: 'outlook' | 'teams') {
    await api(`/integrations/${provider}/connect`, { method: 'POST' });
    setMessage(`${provider} connected (demo mode)`);
    await load();
  }

  async function acceptEmail(id: string, projectId?: string) {
    await api(`/integrations/email/suggestions/${id}/accept`, {
      method: 'POST',
      json: { projectId },
    });
    setMessage('Task created from email');
    await load();
  }

  async function ignoreEmail(id: string) {
    await api(`/integrations/email/suggestions/${id}/ignore`, { method: 'POST' });
    await load();
  }

  async function acceptTeams(id: string, projectId?: string) {
    await api(`/integrations/teams/suggestions/${id}/accept`, {
      method: 'POST',
      json: { projectId },
    });
    setMessage('Task created from Teams message');
    await load();
  }

  async function ignoreTeams(id: string) {
    await api(`/integrations/teams/suggestions/${id}/ignore`, { method: 'POST' });
    await load();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Integrations</h1>
          <p className="mt-2 muted">
            Outlook and Teams connectors suggest tasks from action-oriented messages.
          </p>
        </div>

        {error ? <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-rose-700">{error}</div> : null}
        {message ? <div className="rounded-xl bg-emerald-500/10 px-4 py-3 text-emerald-700">{message}</div> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="font-display text-xl">Microsoft Outlook</h3>
            <p className="mt-2 text-sm muted">
              Detects Task, Issue, Action Item, Follow Up, and Deadline language.
            </p>
            <p className="mt-4 text-sm">
              Status:{' '}
              <span className="chip">{status?.outlook?.enabled ? 'Connected' : 'Not connected'}</span>
            </p>
            <button className="btn-primary mt-4" onClick={() => connect('outlook')}>
              Connect Outlook
            </button>
          </Card>
          <Card>
            <h3 className="font-display text-xl">Microsoft Teams</h3>
            <p className="mt-2 text-sm muted">
              Suggests tasks from “please do”, “can you”, “need by”, and deadline phrases.
            </p>
            <p className="mt-4 text-sm">
              Status:{' '}
              <span className="chip">{status?.teams?.enabled ? 'Connected' : 'Not connected'}</span>
            </p>
            <button className="btn-primary mt-4" onClick={() => connect('teams')}>
              Connect Teams
            </button>
          </Card>
        </div>

        <Card>
          <h3 className="font-display text-xl">Email Suggestions</h3>
          <div className="mt-4 space-y-4">
            {emailSuggestions.map((s) => (
              <div key={s.id} className="rounded-xl border border-[var(--line)] p-4">
                <p className="font-medium">{s.subject}</p>
                <p className="mt-1 text-sm muted">From {s.sender}</p>
                <p className="mt-3 text-sm">{s.body}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(s.metadata?.lineItems || []).map((item: any, idx: number) => (
                    <span key={idx} className="chip">
                      {item.type}: {item.value} — add or ignore
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <select
                    className="input max-w-xs"
                    id={`email-project-${s.id}`}
                    defaultValue={projects[0]?.id || ''}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      const el = document.getElementById(
                        `email-project-${s.id}`,
                      ) as HTMLSelectElement;
                      acceptEmail(s.id, el?.value);
                    }}
                  >
                    Create Task
                  </button>
                  <button className="btn-ghost" onClick={() => ignoreEmail(s.id)}>
                    Ignore
                  </button>
                </div>
              </div>
            ))}
            {!emailSuggestions.length ? <p className="text-sm muted">No pending email suggestions</p> : null}
          </div>
        </Card>

        <Card>
          <h3 className="font-display text-xl">Teams Suggestions</h3>
          <div className="mt-4 space-y-4">
            {teamsSuggestions.map((s) => (
              <div key={s.id} className="rounded-xl border border-[var(--line)] p-4">
                <p className="font-medium">{s.suggestedTitle}</p>
                <p className="mt-1 text-sm muted">
                  {s.sender} · {s.channel}
                </p>
                <p className="mt-3 text-sm">{s.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <select
                    className="input max-w-xs"
                    id={`teams-project-${s.id}`}
                    defaultValue={projects[0]?.id || ''}
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      const el = document.getElementById(
                        `teams-project-${s.id}`,
                      ) as HTMLSelectElement;
                      acceptTeams(s.id, el?.value);
                    }}
                  >
                    Create Task
                  </button>
                  <button className="btn-ghost" onClick={() => ignoreTeams(s.id)}>
                    Ignore
                  </button>
                </div>
              </div>
            ))}
            {!teamsSuggestions.length ? <p className="text-sm muted">No pending Teams suggestions</p> : null}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
