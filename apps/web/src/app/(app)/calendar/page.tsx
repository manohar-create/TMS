'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

function buildCalendarGrid(year: number, month: number) {
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: startDay }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const TYPE_STYLES: Record<string, string> = {
  task: 'bg-primary/10 text-primary',
  milestone: 'bg-purple-500/10 text-purple-600',
  holiday: 'bg-emerald-500/10 text-emerald-600',
};

export default function CalendarPage() {
  const [cursor, setCursor] = useState(new Date());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const from = new Date(year, month - 1, 1).toISOString();
  const to = new Date(year, month + 2, 0).toISOString();

  const { data } = useQuery({
    queryKey: ['calendar-events', from, to],
    queryFn: async () => (await api.get('/calendar/events', { params: { from, to } })).data,
  });

  const cells = useMemo(() => buildCalendarGrid(year, month), [year, month]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, { title: string; type: string; id: string }[]>();
    const all = [...(data?.tasks ?? []), ...(data?.milestones ?? []), ...(data?.holidays ?? [])];
    all.forEach((e: any) => {
      if (!e.start) return;
      const key = new Date(e.start).toDateString();
      map.set(key, [...(map.get(key) ?? []), { title: e.title, type: e.type, id: e.id }]);
    });
    return map;
  }, [data]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-sm text-muted-foreground">Tasks, milestones, and holidays — automatically synced.</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Badge className={TYPE_STYLES.task}>Task</Badge>
          <Badge className={TYPE_STYLES.milestone}>Milestone</Badge>
          <Badge className={TYPE_STYLES.holiday}>Holiday</Badge>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-lg font-semibold">{cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month - 1, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month + 1, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            const dayEvents = date ? eventsByDay.get(date.toDateString()) ?? [] : [];
            const isToday = date && date.toDateString() === new Date().toDateString();
            return (
              <div
                key={i}
                className={cn(
                  'min-h-28 rounded-lg border border-border/50 p-1.5',
                  !date && 'bg-muted/20',
                  isToday && 'border-primary bg-primary/5',
                )}
              >
                {date && <p className="text-xs font-medium text-muted-foreground">{date.getDate()}</p>}
                <div className="mt-1 flex flex-col gap-1">
                  {dayEvents.slice(0, 3).map((e, idx) => {
                    const content = (
                      <span key={idx} className={cn('block truncate rounded px-1.5 py-0.5 text-[11px] font-medium', TYPE_STYLES[e.type])}>
                        {e.title}
                      </span>
                    );
                    return e.type === 'task' ? (
                      <Link key={idx} href={`/tasks/${e.id}`}>
                        {content}
                      </Link>
                    ) : (
                      content
                    );
                  })}
                  {dayEvents.length > 3 && <p className="text-[10px] text-muted-foreground">+{dayEvents.length - 3} more</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
