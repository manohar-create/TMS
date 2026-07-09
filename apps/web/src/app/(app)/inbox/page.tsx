'use client';

import {
  Check, Loader2, Mail, MessageSquare, Sparkles, UserPlus, X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { relativeTime } from '@/lib/utils';

export default function InboxPage() {
  const { isLeadOrAbove } = useAuth();
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [status, setStatus] = useState('PENDING');
  const [acceptTarget, setAcceptTarget] = useState<any>(null);
  const [simulateOpen, setSimulateOpen] = useState(false);

  const load = useCallback(() => {
    api(`/integrations/suggestions?status=${status}`).then(setSuggestions).catch(() => {});
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const ignore = async (id: string) => {
    await api(`/integrations/suggestions/${id}/ignore`, { method: 'POST' });
    toast.success('Suggestion ignored');
    load();
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Sparkles className="h-5 w-5 text-primary" /> Smart Inbox
          </h1>
          <p className="text-sm text-muted-foreground">
            Task suggestions detected in Outlook emails and Microsoft Teams messages
          </p>
        </div>
        <Button variant="outline" onClick={() => setSimulateOpen(true)}>
          <Mail /> Simulate incoming message
        </Button>
      </div>

      <Tabs value={status} onValueChange={setStatus}>
        <TabsList>
          <TabsTrigger value="PENDING">Pending</TabsTrigger>
          <TabsTrigger value="ACCEPTED">Accepted</TabsTrigger>
          <TabsTrigger value="IGNORED">Ignored</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {suggestions.length === 0 && (
          <Card><CardContent className="py-16 text-center text-muted-foreground">
            No {status.toLowerCase()} suggestions. Connect Outlook / Teams in Settings → Integrations,
            or use the simulator to see the flow.
          </CardContent></Card>
        )}
        {suggestions.map((s) => (
          <Card key={s.id}>
            <CardContent className="space-y-3 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${s.source === 'TEAMS' ? 'bg-violet-500/10 text-violet-500' : 'bg-sky-500/10 text-sky-500'}`}>
                    {s.source === 'TEAMS' ? <MessageSquare className="h-4.5 w-4.5" size={18} /> : <Mail className="h-4.5 w-4.5" size={18} />}
                  </span>
                  <div>
                    <p className="font-semibold leading-snug">{s.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.source === 'TEAMS' ? 'Microsoft Teams' : 'Outlook'} · {s.sender ?? 'Unknown sender'} · {relativeTime(s.receivedAt)}
                    </p>
                  </div>
                </div>
                {status === 'PENDING' && isLeadOrAbove && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => setAcceptTarget(s)}><Check /> Create task</Button>
                    <Button size="sm" variant="outline" onClick={() => ignore(s.id)}><X /> Ignore</Button>
                  </div>
                )}
              </div>
              {s.body && <p className="line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">{s.body}</p>}
              <div className="flex flex-wrap items-center gap-1.5">
                {s.detectedKeywords.map((k: string) => (
                  <Badge key={k} className="bg-accent text-accent-foreground">“{k}”</Badge>
                ))}
              </div>
              {(s.detectedClient || s.detectedModule) && (
                <div className="flex items-center gap-2 rounded-lg border border-amber-300/50 bg-amber-50 p-3 text-sm dark:bg-amber-950/30">
                  <UserPlus className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    Detected {s.detectedClient && <>new client <b>{s.detectedClient}</b></>}
                    {s.detectedClient && s.detectedModule && ' with '}
                    {s.detectedModule && <>module <b>{s.detectedModule}</b></>} — add it when creating the task, or ignore.
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <AcceptDialog suggestion={acceptTarget} onClose={() => setAcceptTarget(null)} onDone={load} />
      <SimulateDialog open={simulateOpen} onOpenChange={setSimulateOpen} onDone={() => { setStatus('PENDING'); load(); }} />
    </div>
  );
}

function AcceptDialog({ suggestion, onClose, onDone }: any) {
  const [projects, setProjects] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [form, setForm] = useState<any>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!suggestion) return;
    api('/projects').then(setProjects).catch(() => {});
    api('/users').then(setUsers).catch(() => {});
    setForm({ title: suggestion.subject, projectId: '', assigneeId: '', priority: 'MEDIUM', dueDate: '' });
  }, [suggestion]);

  if (!suggestion) return null;

  const submit = async () => {
    setBusy(true);
    try {
      const task = await api(`/integrations/suggestions/${suggestion.id}/accept`, {
        method: 'POST',
        json: {
          title: form.title,
          projectId: form.projectId || undefined,
          assigneeId: form.assigneeId || undefined,
          priority: form.priority,
          dueDate: form.dueDate || undefined,
        },
      });
      toast.success(`Task TF-${task.taskNumber} created and linked to the ${suggestion.source === 'TEAMS' ? 'Teams conversation' : 'email'}`);
      onClose();
      onDone();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Create task from {suggestion.source === 'TEAMS' ? 'Teams message' : 'email'}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div><Label>Title</Label><Input value={form.title ?? ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Project</Label>
              <Select value={form.projectId ?? ''} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                <option value="">— None —</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Assignee</Label>
              <Select value={form.assigneeId ?? ''} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                <option value="">— Unassigned —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => <option key={p} value={p}>{p}</option>)}
              </Select>
            </div>
            <div>
              <Label>Due date</Label>
              <Input type="date" value={form.dueDate ?? ''} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={submit} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Create task
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SimulateDialog({ open, onOpenChange, onDone }: any) {
  const [source, setSource] = useState('EMAIL');
  const [subject, setSubject] = useState('Follow up: send the deployment checklist — deadline Friday');
  const [body, setBody] = useState('Hi team, this is an action item from today\'s call. Please follow up and share the checklist.\nNew client: Acme Corp with module: Recruiting.');
  const [sender, setSender] = useState('client@example.com');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const result = await api<{ suggested: boolean; reason?: string }>('/integrations/ingest', {
        method: 'POST',
        json: { source, subject, body, sender },
      });
      if (result.suggested) toast.success('Actionable content detected — suggestion created');
      else toast.warning(result.reason ?? 'No actionable keywords found');
      onOpenChange(false);
      onDone();
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Simulate incoming Outlook / Teams message</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">
          In production Microsoft Graph webhooks push messages here automatically. Keywords like
          “task”, “issue”, “action item”, “follow up”, “deadline”, “please do”, “can you”, “need by” trigger a suggestion.
        </p>
        <div className="space-y-3">
          <div>
            <Label>Source</Label>
            <Select value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="EMAIL">Outlook Email</option>
              <option value="TEAMS">Microsoft Teams</option>
            </Select>
          </div>
          <div><Label>Subject / message</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          <div><Label>Body</Label><Textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} /></div>
          <div><Label>Sender</Label><Input value={sender} onChange={(e) => setSender(e.target.value)} /></div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={submit} disabled={busy}>
              {busy && <Loader2 className="animate-spin" />} Ingest message
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
