'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Moon, Plus, Sun, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { formatDate, formatDateTime } from '@/lib/utils';
import { toast } from '@/components/ui/toast-store';

const WIDGET_LABELS: Record<string, string> = {
  totalProjects: 'Total Projects',
  activeProjects: 'Active Projects',
  delayedProjects: 'Delayed Projects',
  completedProjects: 'Completed Projects',
  totalTasks: 'Total Tasks',
  pendingTasks: 'Pending Tasks',
  overdueTasks: 'Overdue Tasks',
  todaysTasks: "Today's Tasks",
  highPriorityTasks: 'High Priority Tasks',
  teamPerformance: 'Team Performance',
  personalPerformance: 'Personal Performance',
};

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ['org-settings'],
    queryFn: async () => (await api.get('/settings/organization')).data,
  });

  const [widgets, setWidgets] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (settings?.settings?.widgets) setWidgets(settings.settings.widgets);
  }, [settings]);

  const saveWidgets = useMutation({
    mutationFn: async (next: Record<string, boolean>) => api.patch('/settings/organization', { settings: { widgets: next } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['org-settings'] });
      toast({ title: 'Dashboard widgets updated', variant: 'success' });
    },
  });

  const toggleWidget = (key: string) => {
    const next = { ...widgets, [key]: !widgets[key] };
    setWidgets(next);
    saveWidgets.mutate(next);
  };

  const isAdmin = user?.role === 'SUPER_ADMIN';
  const canManage = user?.role === 'SUPER_ADMIN' || user?.role === 'MANAGER';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your workspace, appearance, automation and security.</p>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="widgets">Dashboard Widgets</TabsTrigger>
          <TabsTrigger value="templates">Task Templates</TabsTrigger>
          <TabsTrigger value="holidays">Holiday Calendar</TabsTrigger>
          {isAdmin && <TabsTrigger value="api-keys">API Keys</TabsTrigger>}
          {canManage && <TabsTrigger value="audit">Audit Logs</TabsTrigger>}
        </TabsList>

        <TabsContent value="general">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Profile</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center gap-3 pt-0">
                <UserAvatar name={user?.name} imageUrl={user?.profilePictureUrl} className="h-14 w-14 text-lg" />
                <div>
                  <p className="font-semibold">{user?.name}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                  <Badge variant="secondary" className="mt-1">
                    {user?.role.replace('_', ' ')}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Appearance</CardTitle>
                <CardDescription>Switch between light and dark mode across the whole app.</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center gap-3 pt-0">
                {(['light', 'dark', 'system'] as const).map((t) => (
                  <Button key={t} variant={theme === t ? 'default' : 'outline'} size="sm" onClick={() => setTheme(t)}>
                    {t === 'light' && <Sun className="h-4 w-4" />}
                    {t === 'dark' && <Moon className="h-4 w-4" />}
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Button>
                ))}
                <span className="text-xs text-muted-foreground">Currently: {resolvedTheme}</span>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Roles & Permissions</CardTitle>
                <CardDescription>Built-in role capabilities.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 pt-0 text-sm">
                <RoleRow role="Super Admin" desc="Full access — projects, entities, teams, users, permissions, integrations, analytics, deletions." />
                <RoleRow role="Manager" desc="Create projects, assign employees, create teams & tasks, view all tasks, upload files, reports, milestones." />
                <RoleRow role="Team Lead" desc="Create/assign tasks, review & approve completed tasks, update progress, create team tasks." />
                <RoleRow role="Employee" desc="View assigned tasks, update progress, upload proof, comment, mark complete. Cannot delete projects." />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Security</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0 text-sm text-muted-foreground">
                <p>✓ JWT session authentication with role-based access control</p>
                <p>✓ Passwords stored using bcrypt hashing</p>
                <p>✓ Full audit trail of create/update/delete/approve actions</p>
                <p className="text-xs">
                  Microsoft Azure AD OAuth &amp; two-factor authentication are part of the production roadmap — see README.
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="widgets">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Dashboard cards</CardTitle>
              <CardDescription>Choose which stat cards appear on your dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 pt-0 sm:grid-cols-2">
              {Object.entries(WIDGET_LABELS).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span className="text-sm">{label}</span>
                  <Switch checked={widgets[key] !== false} onCheckedChange={() => toggleWidget(key)} />
                </label>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates">
          <TaskTemplatesPanel canManage={canManage} />
        </TabsContent>

        <TabsContent value="holidays">
          <HolidaysPanel canManage={canManage} />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="api-keys">
            <ApiKeysPanel />
          </TabsContent>
        )}

        {canManage && (
          <TabsContent value="audit">
            <AuditLogPanel />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function RoleRow({ role, desc }: { role: string; desc: string }) {
  return (
    <div className="rounded-lg border border-border/60 p-2.5">
      <p className="font-semibold">{role}</p>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </div>
  );
}

function TaskTemplatesPanel({ canManage }: { canManage: boolean }) {
  const queryClient = useQueryClient();
  const { data: templates } = useQuery({
    queryKey: ['task-templates'],
    queryFn: async () => (await api.get('/task-templates')).data,
  });

  const setDefault = useMutation({
    mutationFn: async (id: string) => api.patch(`/task-templates/${id}/set-default`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['task-templates'] }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Task Templates</CardTitle>
        <CardDescription>The default template is applied automatically whenever a new project is created.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {templates?.map((t: any) => (
          <div key={t.id} className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold">
                {t.name} {t.isDefault && <Badge variant="success" className="ml-2">Default</Badge>}
              </p>
              {canManage && !t.isDefault && (
                <Button size="sm" variant="outline" onClick={() => setDefault.mutate(t.id)}>
                  Set as default
                </Button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {t.items.map((item: any) => (
                <Badge key={item.id} variant="secondary">
                  {item.order + 1}. {item.title}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function HolidaysPanel({ canManage }: { canManage: boolean }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', date: '', country: '' });
  const { data: holidays } = useQuery({
    queryKey: ['holidays'],
    queryFn: async () => (await api.get('/holidays')).data,
  });

  const create = useMutation({
    mutationFn: async () => api.post('/holidays', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['holidays'] });
      setForm({ name: '', date: '', country: '' });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => api.delete(`/holidays/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['holidays'] }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Holiday Calendar</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {canManage && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              create.mutate();
            }}
            className="flex flex-wrap items-end gap-2"
          >
            <Input placeholder="Holiday name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-48" required />
            <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            <Input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-32" />
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </form>
        )}
        <div className="space-y-1.5">
          {holidays?.map((h: any) => (
            <div key={h.id} className="flex items-center justify-between rounded-lg border border-border/60 p-2 text-sm">
              <span>
                {h.name} <span className="text-muted-foreground">· {h.country ?? 'Global'}</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{formatDate(h.date)}</span>
                {canManage && (
                  <button onClick={() => remove.mutate(h.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ApiKeysPanel() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [rawKey, setRawKey] = useState<string | null>(null);
  const { data: keys } = useQuery({
    queryKey: ['api-keys'],
    queryFn: async () => (await api.get('/settings/api-keys')).data,
  });

  const create = useMutation({
    mutationFn: async () => (await api.post('/settings/api-keys', { name })).data,
    onSuccess: (data) => {
      setRawKey(data.rawKey);
      setName('');
      queryClient.invalidateQueries({ queryKey: ['api-keys'] });
    },
  });

  const revoke = useMutation({
    mutationFn: async (id: string) => api.delete(`/settings/api-keys/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['api-keys'] }),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">API Keys</CardTitle>
        <CardDescription>For Excel import scripts and third-party API-sourced tasks.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
          className="flex gap-2"
        >
          <Input placeholder="Key name (e.g. Excel Importer)" value={name} onChange={(e) => setName(e.target.value)} required />
          <Button type="submit" size="sm">
            Generate
          </Button>
        </form>
        {rawKey && (
          <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs">
            Copy this key now — it won&apos;t be shown again: <code className="font-mono">{rawKey}</code>
          </div>
        )}
        <div className="space-y-1.5">
          {keys?.map((k: any) => (
            <div key={k.id} className="flex items-center justify-between rounded-lg border border-border/60 p-2 text-sm">
              <span>{k.name}</span>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                {formatDate(k.createdAt)}
                <button onClick={() => revoke.mutate(k.id)} className="text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function AuditLogPanel() {
  const { data: logs } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => (await api.get('/audit-logs')).data,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Audit Logs</CardTitle>
        <CardDescription>Who created, updated, deleted or approved — with timestamps.</CardDescription>
      </CardHeader>
      <CardContent className="max-h-96 space-y-1.5 overflow-y-auto pt-0 scrollbar-thin">
        {logs?.map((log: any) => (
          <div key={log.id} className="flex items-center justify-between border-b border-border/50 py-1.5 text-xs last:border-none">
            <span>
              <span className="font-medium">{log.user?.name ?? 'System'}</span> {log.action.toLowerCase()}d {log.entityType} #{log.entityId.slice(-6)}
            </span>
            <span className="text-muted-foreground">{formatDateTime(log.createdAt)}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
