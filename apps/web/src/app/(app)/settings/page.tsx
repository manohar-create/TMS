'use client';

import {
  Copy, KeyRound, Loader2, Mail, MessageSquare, Moon, Plus, ScrollText,
  Shield, Sun, Trash2,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { formatDate, relativeTime } from '@/lib/utils';

const NOTIFY_CHANNELS = [
  { key: 'email', label: 'Email' },
  { key: 'teams', label: 'Microsoft Teams' },
  { key: 'inApp', label: 'In-App' },
  { key: 'push', label: 'Push Notification' },
  { key: 'desktop', label: 'Desktop Notification' },
];

export default function SettingsPage() {
  const { user, isManager, refresh } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Workspace configuration and preferences</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList className="flex-wrap">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          {isManager && <TabsTrigger value="workspace">Business Rules</TabsTrigger>}
          {isManager && <TabsTrigger value="templates">Task Templates</TabsTrigger>}
          {isManager && <TabsTrigger value="holidays">Holiday Calendar</TabsTrigger>}
          {isManager && <TabsTrigger value="integrations">Integrations</TabsTrigger>}
          <TabsTrigger value="apikeys">API Keys</TabsTrigger>
          {isManager && <TabsTrigger value="audit">Audit Logs</TabsTrigger>}
        </TabsList>

        <TabsContent value="profile"><ProfileTab user={user} refresh={refresh} /></TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle className="text-sm">Theme</CardTitle></CardHeader>
            <CardContent className="flex gap-3">
              {[
                { key: 'light', label: 'Light', icon: Sun },
                { key: 'dark', label: 'Dark', icon: Moon },
                { key: 'system', label: 'System', icon: Shield },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTheme(t.key)}
                  className={`flex w-32 flex-col items-center gap-2 rounded-xl border p-4 transition-colors ${theme === t.key ? 'border-primary bg-accent' : 'hover:bg-accent/40'}`}
                >
                  <t.icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications"><NotificationsTab isManager={isManager} /></TabsContent>
        {isManager && <TabsContent value="workspace"><WorkspaceTab /></TabsContent>}
        {isManager && <TabsContent value="templates"><TemplatesTab /></TabsContent>}
        {isManager && <TabsContent value="holidays"><HolidaysTab /></TabsContent>}
        {isManager && <TabsContent value="integrations"><IntegrationsTab /></TabsContent>}
        <TabsContent value="apikeys"><ApiKeysTab /></TabsContent>
        {isManager && <TabsContent value="audit"><AuditTab /></TabsContent>}
      </Tabs>
    </div>
  );
}

function ProfileTab({ user, refresh }: any) {
  const [name, setName] = useState(user?.name ?? '');
  const [timezone, setTimezone] = useState(user?.timezone ?? 'UTC');
  const [language, setLanguage] = useState(user?.language ?? 'en');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await api('/users/me/preferences', { method: 'PATCH', json: { name, timezone, language } });
      toast.success('Profile updated');
      refresh();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email} · {user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <div className="grid max-w-lg gap-3 sm:grid-cols-2">
          <div><Label>Full name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div>
            <Label>Timezone</Label>
            <Select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              {['UTC', 'Asia/Singapore', 'Asia/Kolkata', 'Australia/Sydney', 'Europe/London', 'Europe/Madrid', 'America/New_York'].map((tz) => (
                <option key={tz}>{tz}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Language</Label>
            <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="de">Deutsch</option>
              <option value="fr">Français</option>
              <option value="hi">हिन्दी</option>
              <option value="zh">中文</option>
            </Select>
          </div>
        </div>
        <Button onClick={save} disabled={busy}>{busy && <Loader2 className="animate-spin" />} Save profile</Button>
      </CardContent>
    </Card>
  );
}

function NotificationsTab({ isManager }: { isManager: boolean }) {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api('/settings').then((all) => {
      setSettings(all.notifications ?? { email: true, teams: true, inApp: true, push: false, desktop: true });
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  const toggle = async (key: string, value: boolean) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    if (isManager) {
      try { await api('/settings/notifications', { method: 'PUT', json: { value: next } }); }
      catch (e: any) { toast.error(e.message); }
    }
  };

  if (!loaded) return <Loader2 className="mx-auto my-12 h-6 w-6 animate-spin text-muted-foreground" />;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-sm">Channels</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {NOTIFY_CHANNELS.map((c) => (
            <label key={c.key} className="flex items-center justify-between text-sm">
              {c.label}
              <Switch checked={settings[c.key] ?? false} onCheckedChange={(v) => toggle(c.key, v)} />
            </label>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Notify me when</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          {[
            'Task assigned to me', 'Comment added on my task', 'Task due tomorrow', 'Task completed',
            'Approval required', 'Task overdue', 'Project updated',
          ].map((label) => (
            <p key={label} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {label}
            </p>
          ))}
          <p className="pt-2 text-xs">These events are delivered in real time via Socket.IO and stored in your notification feed.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function WorkspaceTab() {
  const [working, setWorking] = useState<any>({ start: '09:00', end: '18:00', workDays: [1, 2, 3, 4, 5] });
  const [rules, setRules] = useState<any>({ autoAssignOverdueNotifications: true, requireApprovalHighPriority: false, autoArchiveClosedAfterDays: 30 });

  useEffect(() => {
    api('/settings').then((all) => {
      if (all.workingHours) setWorking(all.workingHours);
      if (all.businessRules) setRules(all.businessRules);
    }).catch(() => {});
  }, []);

  const save = async () => {
    try {
      await api('/settings/workingHours', { method: 'PUT', json: { value: working } });
      await api('/settings/businessRules', { method: 'PUT', json: { value: rules } });
      toast.success('Workspace settings saved');
    } catch (e: any) { toast.error(e.message); }
  };

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-sm">Working hours</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Start</Label><Input type="time" value={working.start} onChange={(e) => setWorking({ ...working, start: e.target.value })} /></div>
            <div><Label>End</Label><Input type="time" value={working.end} onChange={(e) => setWorking({ ...working, end: e.target.value })} /></div>
          </div>
          <div>
            <Label>Working days</Label>
            <div className="flex gap-1.5">
              {days.map((d, i) => (
                <button
                  key={d}
                  onClick={() => setWorking({
                    ...working,
                    workDays: working.workDays.includes(i)
                      ? working.workDays.filter((x: number) => x !== i)
                      : [...working.workDays, i],
                  })}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${working.workDays.includes(i) ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-accent'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-sm">Automation & business rules</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <label className="flex items-center justify-between">
            Notify assignees automatically when tasks become overdue
            <Switch checked={rules.autoAssignOverdueNotifications} onCheckedChange={(v) => setRules({ ...rules, autoAssignOverdueNotifications: v })} />
          </label>
          <label className="flex items-center justify-between">
            Require approval for critical-priority tasks
            <Switch checked={rules.requireApprovalHighPriority} onCheckedChange={(v) => setRules({ ...rules, requireApprovalHighPriority: v })} />
          </label>
          <div className="flex items-center justify-between gap-2">
            <span>Auto-archive closed tasks after (days)</span>
            <Input
              type="number" className="w-20"
              value={rules.autoArchiveClosedAfterDays}
              onChange={(e) => setRules({ ...rules, autoArchiveClosedAfterDays: Number(e.target.value) })}
            />
          </div>
          <Button onClick={save}>Save settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function TemplatesTab() {
  const [templates, setTemplates] = useState<any[]>([]);

  const load = useCallback(() => {
    api('/settings/templates/all').then(setTemplates).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        The default template is applied automatically when a project is created — it generates the standard
        implementation plan (Kickoff → … → Closure).
      </p>
      {templates.map((t) => (
        <Card key={t.id}>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm">
              {t.name} {t.isDefault && <Badge className="ml-2 bg-accent text-accent-foreground">Default — auto-applied</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {t.items.map((item: any, i: number) => (
                <Badge key={item.id} className="bg-secondary text-secondary-foreground">
                  {i + 1}. {item.title} <span className="text-muted-foreground">({item.durationDays}d)</span>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function HolidaysTab() {
  const [holidays, setHolidays] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', date: '', country: '' });

  const load = useCallback(() => {
    api('/settings/holidays/all').then(setHolidays).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!form.name || !form.date) { toast.error('Name and date are required'); return; }
    await api('/settings/holidays', { method: 'POST', json: form });
    setForm({ name: '', date: '', country: '' });
    toast.success('Holiday added');
    load();
  };

  const remove = async (id: string) => {
    await api(`/settings/holidays/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">Holiday calendar (shown on the calendar view)</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Input className="max-w-48" placeholder="Holiday name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input className="max-w-40" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Input className="max-w-40" placeholder="Country (optional)" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <Button onClick={add}><Plus /> Add</Button>
        </div>
        <div className="space-y-1.5">
          {holidays.map((h) => (
            <div key={h.id} className="flex items-center gap-3 rounded-lg border p-2.5 text-sm">
              <span className="font-medium">{h.name}</span>
              <span className="text-muted-foreground">{formatDate(h.date)}</span>
              {h.country && <Badge className="bg-secondary text-secondary-foreground">{h.country}</Badge>}
              <button onClick={() => remove(h.id)} className="ml-auto text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {holidays.length === 0 && <p className="text-sm text-muted-foreground">No holidays configured.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function IntegrationsTab() {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const { user } = useAuth();

  const load = useCallback(() => {
    api('/settings/integrations/all').then(setIntegrations).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggle = async (provider: string, enabled: boolean) => {
    try {
      await api(`/settings/integrations/${provider}`, { method: 'PUT', json: { enabled } });
      toast.success(`${provider} ${enabled ? 'enabled' : 'disabled'}`);
      load();
    } catch (e: any) { toast.error(e.message); }
  };

  const meta: Record<string, { label: string; icon: any; desc: string }> = {
    outlook: {
      label: 'Microsoft Outlook', icon: Mail,
      desc: 'Scans incoming emails for keywords (task, issue, action item, follow up, deadline) and suggests tasks with subject, body, sender and attachments captured.',
    },
    teams: {
      label: 'Microsoft Teams', icon: MessageSquare,
      desc: 'Detects actionable Teams messages ("please do", "can you", "need by Friday"…) and offers one-click task creation, linked back to the conversation.',
    },
    'azure-ad': {
      label: 'Microsoft Azure AD (OAuth login)', icon: Shield,
      desc: 'Single sign-on with your Microsoft 365 tenant. Configure tenant ID, client ID and secret via environment variables.',
    },
  };

  return (
    <div className="space-y-3">
      {integrations.map((i) => {
        const m = meta[i.provider] ?? { label: i.provider, icon: KeyRound, desc: '' };
        return (
          <Card key={i.id}>
            <CardContent className="flex items-start gap-4 p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent">
                <m.icon className="h-5 w-5 text-accent-foreground" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{m.label}</p>
                <p className="text-sm text-muted-foreground">{m.desc}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Requires Microsoft Graph credentials (AZURE_AD_TENANT_ID / CLIENT_ID / CLIENT_SECRET). Use the Inbox simulator to demo the flow without a tenant.
                </p>
              </div>
              <Switch
                checked={i.enabled}
                disabled={user?.role !== 'SUPER_ADMIN'}
                onCheckedChange={(v) => toggle(i.provider, v)}
              />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ApiKeysTab() {
  const [keys, setKeys] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [created, setCreated] = useState<any>(null);

  const load = useCallback(() => {
    api('/settings/api-keys/mine').then(setKeys).catch(() => {});
  }, []);
  useEffect(() => { load(); }, [load]);

  const create = async () => {
    if (!name.trim()) { toast.error('Give the key a name'); return; }
    const key = await api('/settings/api-keys', { method: 'POST', json: { name } });
    setCreated(key);
    setName('');
    load();
  };

  const revoke = async (id: string) => {
    await api(`/settings/api-keys/${id}`, { method: 'DELETE' });
    toast.success('API key revoked');
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">API keys — create tasks programmatically (source: API)</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input className="max-w-64" placeholder="Key name, e.g. CI pipeline" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={create}><Plus /> Generate key</Button>
        </div>
        {created && (
          <div className="space-y-2 rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-sm dark:bg-amber-950/30">
            <p className="font-medium">Copy your key now — it won&apos;t be shown again:</p>
            <div className="flex gap-2">
              <Input readOnly value={created.key} className="font-mono text-xs" />
              <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(created.key); toast.success('Copied'); }}>
                <Copy />
              </Button>
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          {keys.map((k) => (
            <div key={k.id} className="flex items-center gap-3 rounded-lg border p-2.5 text-sm">
              <KeyRound className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{k.name}</span>
              <span className="font-mono text-xs text-muted-foreground">{k.prefix}…</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {k.lastUsedAt ? `Last used ${relativeTime(k.lastUsedAt)}` : 'Never used'}
              </span>
              <button onClick={() => revoke(k.id)} className="text-muted-foreground hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {keys.length === 0 && <p className="text-sm text-muted-foreground">No API keys yet.</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function AuditTab() {
  const [logs, setLogs] = useState<any>({ items: [], total: 0 });
  const [entityType, setEntityType] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const qs = new URLSearchParams({ page: String(page), pageSize: '30' });
    if (entityType) qs.set('entityType', entityType);
    api(`/audit-logs?${qs}`).then(setLogs).catch(() => {});
  }, [entityType, page]);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm"><ScrollText className="h-4 w-4" /> Audit trail ({logs.total} events)</CardTitle>
        <Select className="w-40" value={entityType} onChange={(e) => { setEntityType(e.target.value); setPage(1); }}>
          <option value="">All entities</option>
          {['Project', 'Task', 'Entity', 'Team', 'User', 'Invitation', 'Milestone', 'Attachment', 'AppSetting', 'Integration', 'ApiKey'].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase text-muted-foreground">
                {['Who', 'Action', 'Entity', 'Changes', 'IP', 'When'].map((h) => (
                  <th key={h} className="px-2 py-2 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.items.map((l: any) => (
                <tr key={l.id} className="border-b align-top last:border-0">
                  <td className="px-2 py-2 font-medium">{l.user?.name ?? 'System'}</td>
                  <td className="px-2 py-2">
                    <Badge className={
                      l.action === 'DELETE' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                        : l.action === 'CREATE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-secondary text-secondary-foreground'
                    }>
                      {l.action}
                    </Badge>
                  </td>
                  <td className="px-2 py-2">
                    <span className="text-muted-foreground">{l.entityType}</span>{' '}
                    <span className="font-medium">{l.entityName ?? ''}</span>
                  </td>
                  <td className="max-w-72 px-2 py-2 text-xs text-muted-foreground">
                    {l.oldValue && <div className="truncate">old: {JSON.stringify(l.oldValue)}</div>}
                    {l.newValue && <div className="truncate">new: {JSON.stringify(l.newValue)}</div>}
                  </td>
                  <td className="px-2 py-2 text-xs text-muted-foreground">{l.ipAddress ?? '—'}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-xs text-muted-foreground">{relativeTime(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-muted-foreground">Page {page}</span>
          <Button variant="outline" size="sm" disabled={page * 30 >= logs.total} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      </CardContent>
    </Card>
  );
}
