'use client';

import { useCallback, useEffect, useState } from 'react';
import { TaskCalendar } from '@/components/tasks/task-calendar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [data, setData] = useState<any>({ tasks: [], milestones: [], holidays: [], projectDeadlines: [] });

  const load = useCallback(() => {
    const from = new Date(month.getFullYear(), month.getMonth() - 1, 20).toISOString();
    const to = new Date(month.getFullYear(), month.getMonth() + 1, 10).toISOString();
    api(`/dashboard/calendar?from=${from}&to=${to}`).then(setData).catch(() => {});
  }, [month]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
          <p className="text-sm text-muted-foreground">
            Tasks, milestones, holidays and project deadlines
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</Button>
          <span className="min-w-44 text-center font-semibold">
            {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <Button variant="outline" size="sm" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</Button>
          <Button variant="ghost" size="sm" onClick={() => setMonth(new Date())}>Today</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">■ Tasks (start → due)</Badge>
        <Badge className="bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">◆ Milestones</Badge>
        <Badge className="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">🚩 Project deadlines</Badge>
        <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">🎉 Holidays</Badge>
      </div>

      <TaskCalendar
        tasks={data.tasks}
        month={month}
        extras={{ milestones: data.milestones, holidays: data.holidays, projectDeadlines: data.projectDeadlines }}
      />
    </div>
  );
}
