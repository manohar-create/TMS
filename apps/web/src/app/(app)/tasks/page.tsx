'use client';

import {
  Archive, CalendarDays, CheckCircle2, Clock, FileSpreadsheet,
  GanttChartSquare, Kanban, List, Plus, Search,
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TaskBoard } from '@/components/tasks/task-board';
import { TaskCalendar } from '@/components/tasks/task-calendar';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { TaskTable } from '@/components/tasks/task-table';
import { TaskTimeline } from '@/components/tasks/task-timeline';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { PRIORITIES, TASK_STATUSES, STATUS_LABELS } from '@/lib/constants';

const VIEWS = [
  { key: 'all', label: 'All Tasks' },
  { key: 'my', label: 'My Tasks' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
  { key: 'overdue', label: 'Overdue', icon: Clock },
  { key: 'archived', label: 'Archived', icon: Archive },
];

function TasksView() {
  const params = useSearchParams();
  const { isLeadOrAbove } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [view, setView] = useState(params.get('view') ?? 'all');
  const [display, setDisplay] = useState<'list' | 'board' | 'calendar' | 'timeline'>('list');
  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState(params.get('projectId') ?? '');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState(params.get('priority') ?? '');
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [month, setMonth] = useState(new Date());

  const load = useCallback(() => {
    const qs = new URLSearchParams({ view });
    if (search) qs.set('search', search);
    if (projectId) qs.set('projectId', projectId);
    if (status) qs.set('status', status);
    if (priority) qs.set('priority', priority);
    api(`/tasks?${qs}`).then(setTasks).catch(() => {});
  }, [view, search, projectId, status, priority]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    api('/projects').then(setProjects).catch(() => {});
  }, []);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground">{tasks.length} tasks</p>
        </div>
        <div className="flex gap-2">
          {isLeadOrAbove && (
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <FileSpreadsheet /> Import
            </Button>
          )}
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Create Task
          </Button>
        </div>
      </div>

      <Tabs value={view} onValueChange={setView}>
        <TabsList className="flex-wrap">
          {VIEWS.map((v) => (
            <TabsTrigger key={v.key} value={v.key}>{v.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-56">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks…"
            className="h-9 w-full rounded-md border bg-card pl-9 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Select className="w-44" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
          <option value="">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
        <Select className="w-36" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </Select>
        <Select className="w-36" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>

        <div className="ml-auto flex rounded-lg border bg-card p-0.5 shadow-sm">
          {([
            { key: 'list', icon: List, label: 'List' },
            { key: 'board', icon: Kanban, label: 'Kanban' },
            { key: 'calendar', icon: CalendarDays, label: 'Calendar' },
            { key: 'timeline', icon: GanttChartSquare, label: 'Timeline' },
          ] as const).map((d) => (
            <button
              key={d.key}
              onClick={() => setDisplay(d.key)}
              title={d.label}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                display === d.key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <d.icon className="h-3.5 w-3.5" /> {d.label}
            </button>
          ))}
        </div>
      </div>

      {display === 'list' && <TaskTable tasks={tasks} />}
      {display === 'board' && <TaskBoard tasks={tasks} onChanged={load} />}
      {display === 'timeline' && <TaskTimeline tasks={tasks} />}
      {display === 'calendar' && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</Button>
            <span className="min-w-40 text-center text-sm font-semibold">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
            <Button variant="outline" size="sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</Button>
            <Button variant="ghost" size="sm" onClick={() => setMonth(new Date())}>Today</Button>
          </div>
          <TaskCalendar tasks={tasks} month={month} />
        </div>
      )}

      <TaskFormDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={load} />
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} onDone={load} projects={projects} />
    </div>
  );
}

function ImportDialog({ open, onOpenChange, onDone, projects }: any) {
  const [text, setText] = useState('');
  const [projectId, setProjectId] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    // parse CSV/TSV: title, description, priority, dueDate
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) { toast.error('Paste at least one row'); return; }
    const sep = lines[0].includes('\t') ? '\t' : ',';
    const header = lines[0].toLowerCase().split(sep).map((h) => h.trim());
    const hasHeader = header.includes('title');
    const rows = (hasHeader ? lines.slice(1) : lines).map((line) => {
      const cells = line.split(sep).map((c) => c.trim());
      if (hasHeader) {
        const row: any = {};
        header.forEach((h, i) => { row[h] = cells[i]; });
        return row;
      }
      return { title: cells[0], description: cells[1], priority: cells[2], dueDate: cells[3] };
    });
    setBusy(true);
    try {
      const result = await api<{ created: number; skipped: any[] }>('/tasks/import', {
        method: 'POST',
        json: { rows, projectId: projectId || undefined },
      });
      toast.success(`Imported ${result.created} tasks${result.skipped.length ? `, skipped ${result.skipped.length}` : ''}`);
      if (result.skipped.length > 0) {
        result.skipped.slice(0, 3).forEach((s) => toast.warning(`${s.title}: ${s.reason}`));
      }
      onOpenChange(false);
      setText('');
      onDone();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Import tasks from Excel / CSV</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Paste rows copied from Excel (or CSV). Columns: <b>title, description, priority, dueDate</b>.
            A header row is detected automatically.
          </p>
          <div>
            <Label>Target project (optional)</Label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">— None —</option>
              {projects.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
          <Textarea
            rows={8} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={'title,description,priority,dueDate\nPrepare cutover plan,For SG entity,HIGH,2026-08-01'}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button onClick={submit} disabled={busy}>Import</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function TasksPage() {
  return <Suspense><TasksView /></Suspense>;
}
