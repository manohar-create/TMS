'use client';

import { CalendarDays, GanttChartSquare, Kanban, List, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { TaskBoard } from '@/components/tasks/task-board';
import { TaskCalendar } from '@/components/tasks/task-calendar';
import { TaskFormDialog } from '@/components/tasks/task-form';
import { TaskTable } from '@/components/tasks/task-table';
import { TaskTimeline } from '@/components/tasks/task-timeline';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const VIEWS = [
  { key: 'my', label: 'Assigned to me' },
  { key: 'today', label: "Today's Tasks" },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'waiting', label: 'Waiting' },
  { key: 'blocked', label: 'Blocked' },
];

export default function MyTasksPage() {
  const { user } = useAuth();
  const [view, setView] = useState('my');
  const [display, setDisplay] = useState<'list' | 'board' | 'calendar' | 'timeline'>('list');
  const [tasks, setTasks] = useState<any[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [month, setMonth] = useState(new Date());

  const load = useCallback(() => {
    const qs = new URLSearchParams({ view });
    // overdue/completed/waiting/blocked views are scoped to me on this page
    if (view !== 'my' && view !== 'today' && user) qs.set('assigneeId', user.id);
    api(`/tasks?${qs}`).then(setTasks).catch(() => {});
  }, [view, user]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Tasks</h1>
          <p className="text-sm text-muted-foreground">{tasks.length} tasks</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus /> Create Task</Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={view} onValueChange={setView}>
          <TabsList className="flex-wrap">
            {VIEWS.map((v) => <TabsTrigger key={v.key} value={v.key}>{v.label}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="ml-auto flex rounded-lg border bg-card p-0.5 shadow-sm">
          {([
            { key: 'list', icon: List, label: 'List' },
            { key: 'board', icon: Kanban, label: 'Kanban' },
            { key: 'calendar', icon: CalendarDays, label: 'Calendar' },
            { key: 'timeline', icon: GanttChartSquare, label: 'Timeline' },
          ] as const).map((d) => (
            <button
              key={d.key} onClick={() => setDisplay(d.key)} title={d.label}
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
          </div>
          <TaskCalendar tasks={tasks} month={month} />
        </div>
      )}

      <TaskFormDialog open={createOpen} onOpenChange={setCreateOpen} onSaved={load} />
    </div>
  );
}
