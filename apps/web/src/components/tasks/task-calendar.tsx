'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Month grid calendar plotting tasks across their start→due range. */
export function TaskCalendar({
  tasks, month, extras,
}: {
  tasks: any[];
  month: Date;
  extras?: { milestones?: any[]; holidays?: any[]; projectDeadlines?: any[] };
}) {
  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday first
    const start = new Date(first);
    start.setDate(first.getDate() - startOffset);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [month]);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  const itemsForDay = (day: Date) => {
    const dayStart = new Date(day); dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day); dayEnd.setHours(23, 59, 59, 999);
    const dayTasks = tasks.filter((t) => {
      const start = t.startDate ? new Date(t.startDate) : null;
      const due = t.dueDate ? new Date(t.dueDate) : null;
      if (start && due) return start <= dayEnd && due >= dayStart;
      if (due) return sameDay(due, day);
      if (start) return sameDay(start, day);
      return false;
    });
    const milestones = (extras?.milestones ?? []).filter((m) => m.dueDate && sameDay(new Date(m.dueDate), day));
    const holidays = (extras?.holidays ?? []).filter((h) => sameDay(new Date(h.date), day));
    const deadlines = (extras?.projectDeadlines ?? []).filter((p) => p.endDate && sameDay(new Date(p.endDate), day));
    return { dayTasks, milestones, holidays, deadlines };
  };

  const today = new Date();

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="grid grid-cols-7 border-b bg-muted/50 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {WEEKDAYS.map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, i) => {
          const inMonth = day.getMonth() === month.getMonth();
          const { dayTasks, milestones, holidays, deadlines } = itemsForDay(day);
          return (
            <div
              key={i}
              className={cn(
                'min-h-24 border-b border-r p-1.5 [&:nth-child(7n)]:border-r-0',
                !inMonth && 'bg-muted/30 text-muted-foreground',
              )}
            >
              <span
                className={cn(
                  'mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                  sameDay(day, today) && 'bg-primary text-primary-foreground',
                )}
              >
                {day.getDate()}
              </span>
              <div className="space-y-0.5">
                {holidays.map((h) => (
                  <div key={h.id} className="truncate rounded bg-rose-100 px-1 py-0.5 text-[10px] font-medium text-rose-700 dark:bg-rose-950 dark:text-rose-300" title={`Holiday: ${h.name}`}>
                    🎉 {h.name}
                  </div>
                ))}
                {milestones.map((m) => (
                  <div key={m.id} className="truncate rounded bg-violet-100 px-1 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-950 dark:text-violet-300" title={`Milestone: ${m.name}`}>
                    ◆ {m.name}
                  </div>
                ))}
                {deadlines.map((p) => (
                  <div key={p.id} className="truncate rounded bg-red-100 px-1 py-0.5 text-[10px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300" title={`Project deadline: ${p.name}`}>
                    🚩 {p.name}
                  </div>
                ))}
                {dayTasks.slice(0, 3).map((t) => (
                  <Link
                    key={t.id}
                    href={`/tasks/${t.id}`}
                    className="block truncate rounded px-1 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-70"
                    style={{
                      backgroundColor: `${t.project?.color ?? '#6366f1'}22`,
                      color: t.project?.color ?? '#6366f1',
                    }}
                    title={t.title}
                  >
                    {t.title}
                  </Link>
                ))}
                {dayTasks.length > 3 && (
                  <span className="block px-1 text-[10px] text-muted-foreground">+{dayTasks.length - 3} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
