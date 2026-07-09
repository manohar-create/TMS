'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Kanban, List, Search } from 'lucide-react';
import { api } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { TaskRow } from '@/components/tasks/task-row';
import { KanbanBoard } from '@/components/tasks/kanban-board';
import { TaskCalendarView } from '@/components/tasks/task-calendar-view';
import { CreateTaskDialog } from '@/components/tasks/create-task-dialog';
import type { Task } from '@/lib/types';
import type { TaskListView } from '@/lib/task-view';

const VIEW_TABS: { key: TaskListView; label: string }[] = [
  { key: 'my', label: 'My Tasks' },
  { key: 'today', label: "Today's" },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'waiting', label: 'Waiting' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'team', label: 'Team Tasks' },
  { key: 'archived', label: 'Archived' },
  { key: 'all', label: 'All' },
];

type LayoutMode = 'list' | 'kanban' | 'calendar';

export default function TasksPage() {
  const [view, setView] = useState<TaskListView>('my');
  const [layout, setLayout] = useState<LayoutMode>('list');
  const [search, setSearch] = useState('');

  const { data: tasks, isLoading } = useQuery<Task[]>({
    queryKey: ['tasks', { view }],
    queryFn: async () => (await api.get('/tasks', { params: { view } })).data,
  });

  const filtered = (tasks ?? []).filter(
    (t) =>
      !search ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.taskNumber.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-muted-foreground">List, Kanban, Calendar and Timeline views of your work.</p>
        </div>
        <CreateTaskDialog />
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as TaskListView)}>
        <TabsList className="flex-wrap">
          {VIEW_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks…" className="pl-9" />
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <LayoutButton icon={List} active={layout === 'list'} onClick={() => setLayout('list')} label="List" />
          <LayoutButton icon={Kanban} active={layout === 'kanban'} onClick={() => setLayout('kanban')} label="Kanban" />
          <LayoutButton icon={CalendarDays} active={layout === 'calendar'} onClick={() => setLayout('calendar')} label="Calendar" />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
          No tasks in this view.
        </div>
      ) : layout === 'list' ? (
        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </div>
      ) : layout === 'kanban' ? (
        <KanbanBoard tasks={filtered} />
      ) : (
        <TaskCalendarView tasks={filtered} />
      )}
    </div>
  );
}

function LayoutButton({
  icon: Icon,
  active,
  onClick,
  label,
}: {
  icon: React.ElementType;
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <Button variant={active ? 'secondary' : 'ghost'} size="sm" onClick={onClick} className={cn(active && 'shadow-sm')}>
      <Icon className="h-4 w-4" /> {label}
    </Button>
  );
}
