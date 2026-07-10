'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Mail, MessagesSquare, Plug, Sparkles, X } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast-store';
import { formatDateTime } from '@/lib/utils';

export default function IntegrationsPage() {
  const queryClient = useQueryClient();

  const { data: integrations } = useQuery({
    queryKey: ['integrations'],
    queryFn: async () => (await api.get('/integrations')).data,
  });

  const { data: emails } = useQuery({
    queryKey: ['integration-emails'],
    queryFn: async () => (await api.get('/integrations/emails')).data,
  });

  const { data: messages } = useQuery({
    queryKey: ['integration-messages'],
    queryFn: async () => (await api.get('/integrations/teams-messages')).data,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ provider, connect }: { provider: string; connect: boolean }) =>
      api.post(`/integrations/${provider}/${connect ? 'connect' : 'disconnect'}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integrations'] }),
  });

  const convertEmailMutation = useMutation({
    mutationFn: async (id: string) => api.post(`/integrations/emails/${id}/convert-to-task`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integration-emails'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Task created from email', variant: 'success' });
    },
  });

  const dismissEmailMutation = useMutation({
    mutationFn: async (id: string) => api.post(`/integrations/emails/${id}/dismiss`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integration-emails'] }),
  });

  const convertMessageMutation = useMutation({
    mutationFn: async (id: string) => api.post(`/integrations/teams-messages/${id}/convert-to-task`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integration-messages'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast({ title: 'Task created from Teams message', variant: 'success' });
    },
  });

  const dismissMessageMutation = useMutation({
    mutationFn: async (id: string) => api.post(`/integrations/teams-messages/${id}/dismiss`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integration-messages'] }),
  });

  const [emailForm, setEmailForm] = useState({ subject: '', sender: '', bodyPreview: '' });
  const simulateEmail = useMutation({
    mutationFn: async () => api.post('/integrations/emails/simulate', emailForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integration-emails'] });
      setEmailForm({ subject: '', sender: '', bodyPreview: '' });
      toast({ title: 'Simulated email received', variant: 'success' });
    },
  });

  const [teamsForm, setTeamsForm] = useState({ channel: '', sender: '', message: '' });
  const simulateTeams = useMutation({
    mutationFn: async () => api.post('/integrations/teams-messages/simulate', teamsForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integration-messages'] });
      setTeamsForm({ channel: '', sender: '', message: '' });
      toast({ title: 'Simulated Teams message received', variant: 'success' });
    },
  });

  const outlook = integrations?.find((i: any) => i.provider === 'OUTLOOK');
  const teams = integrations?.find((i: any) => i.provider === 'TEAMS');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Integrations</h1>
        <p className="text-sm text-muted-foreground">
          Connect Microsoft Outlook and Teams to automatically capture tasks from email and chat.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <IntegrationCard
          icon={Mail}
          title="Microsoft Outlook"
          description="Detects task, issue, action item, follow-up and deadline keywords in incoming email."
          connected={outlook?.status === 'CONNECTED'}
          onToggle={(connect) => toggleMutation.mutate({ provider: 'outlook', connect })}
        />
        <IntegrationCard
          icon={MessagesSquare}
          title="Microsoft Teams"
          description='Detects phrases like "please do", "can you", "need by Friday" in channel & chat messages.'
          connected={teams?.status === 'CONNECTED'}
          onToggle={(connect) => toggleMutation.mutate({ provider: 'teams', connect })}
        />
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <Plug className="h-4 w-4" /> Demo: simulate an incoming email or Teams message
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 pt-0 sm:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              simulateEmail.mutate();
            }}
            className="space-y-2 rounded-lg border border-border p-3"
          >
            <p className="text-xs font-semibold text-muted-foreground">Simulate Outlook email</p>
            <Input placeholder="Subject" value={emailForm.subject} onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })} required />
            <Input placeholder="Sender email" value={emailForm.sender} onChange={(e) => setEmailForm({ ...emailForm, sender: e.target.value })} required />
            <Textarea
              placeholder="Body — try mentioning a deadline, action item, or 'new client called X, module is Y'"
              rows={2}
              value={emailForm.bodyPreview}
              onChange={(e) => setEmailForm({ ...emailForm, bodyPreview: e.target.value })}
              required
            />
            <Button type="submit" size="sm" disabled={simulateEmail.isPending}>
              Send simulated email
            </Button>
          </form>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              simulateTeams.mutate();
            }}
            className="space-y-2 rounded-lg border border-border p-3"
          >
            <p className="text-xs font-semibold text-muted-foreground">Simulate Teams message</p>
            <Input placeholder="Channel" value={teamsForm.channel} onChange={(e) => setTeamsForm({ ...teamsForm, channel: e.target.value })} required />
            <Input placeholder="Sender" value={teamsForm.sender} onChange={(e) => setTeamsForm({ ...teamsForm, sender: e.target.value })} required />
            <Textarea
              placeholder="Message — try 'Can you finish the config? Need by Friday.'"
              rows={2}
              value={teamsForm.message}
              onChange={(e) => setTeamsForm({ ...teamsForm, message: e.target.value })}
              required
            />
            <Button type="submit" size="sm" disabled={simulateTeams.isPending}>
              Send simulated message
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Email Inbox</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {!emails?.length ? (
              <p className="text-sm text-muted-foreground">No emails captured yet.</p>
            ) : (
              emails.map((email: any) => (
                <div key={email.id} className="rounded-lg border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{email.subject}</p>
                      <p className="text-xs text-muted-foreground">From {email.sender} · {formatDateTime(email.receivedAt)}</p>
                    </div>
                    {email.taskId ? (
                      <Badge variant="success">Task created</Badge>
                    ) : email.suggestedTask ? (
                      <Badge variant="warning" className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Suggested task
                      </Badge>
                    ) : null}
                  </div>
                  {email.bodyPreview && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{email.bodyPreview}</p>}
                  {email.detectedEntity && (
                    <div className="mt-2 flex items-center gap-2 rounded-md bg-accent px-2 py-1.5 text-xs text-accent-foreground">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span className="flex-1">{email.detectedEntity}</span>
                      <button
                        type="button"
                        className="font-semibold underline hover:text-primary"
                        onClick={() => toast({ title: 'Noted', description: 'New client/module reference saved for follow-up.', variant: 'success' })}
                      >
                        Add
                      </button>
                      <span>/</span>
                      <button
                        type="button"
                        className="font-semibold underline hover:text-primary"
                        onClick={() => dismissEmailMutation.mutate(email.id)}
                      >
                        Ignore
                      </button>
                    </div>
                  )}
                  {!email.taskId && email.suggestedTask && (
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => convertEmailMutation.mutate(email.id)}>
                        <Check className="h-3.5 w-3.5" /> Create Task
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => dismissEmailMutation.mutate(email.id)}>
                        <X className="h-3.5 w-3.5" /> Ignore
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Teams Messages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            {!messages?.length ? (
              <p className="text-sm text-muted-foreground">No Teams messages captured yet.</p>
            ) : (
              messages.map((msg: any) => (
                <div key={msg.id} className="rounded-lg border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">#{msg.channel} · {msg.sender}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(msg.sentAt)}</p>
                    </div>
                    {msg.taskId ? (
                      <Badge variant="success">Task created</Badge>
                    ) : msg.suggestedTask ? (
                      <Badge variant="warning" className="flex items-center gap-1">
                        <Sparkles className="h-3 w-3" /> Suggested task
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{msg.message}</p>
                  {!msg.taskId && msg.suggestedTask && (
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" onClick={() => convertMessageMutation.mutate(msg.id)}>
                        <Check className="h-3.5 w-3.5" /> Create Task
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => dismissMessageMutation.mutate(msg.id)}>
                        <X className="h-3.5 w-3.5" /> Ignore
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function IntegrationCard({
  icon: Icon,
  title,
  description,
  connected,
  onToggle,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  connected: boolean;
  onToggle: (connect: boolean) => void;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <Button variant={connected ? 'outline' : 'default'} size="sm" onClick={() => onToggle(!connected)}>
          {connected ? 'Disconnect' : 'Connect'}
        </Button>
      </CardContent>
    </Card>
  );
}
