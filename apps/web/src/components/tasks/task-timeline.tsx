'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { cn, formatDate } from '@/lib/utils';

const DAY = 86400000;

/** Lightweight Gantt-style timeline for tasks with start/due dates. */
export function TaskTimeline({ tasks }: { tasks: any[] }) {
  const items = useMemo(
    () => tasks.filter((t) => t.startDate || t.dueDate).map((t) => ({
      ...t,
      start: new Date(t.startDate ?? t.dueDate).getTime(),
      end: new Date(t.dueDate ?? t.startDate).getTime() + DAY,
    })),
    [tasks],
  );

  const { min, max, weeks } = useMemo(() => {
    if (items.length === 0) return { min: 0, max: 0, weeks: [] as { ts: number; label: string }[] };
    let lo = Math.min(...items.map((i) => i.start));
    let hi = Math.max(...items.map((i) => i.end));
    lo -= 3 * DAY; hi += 3 * DAY;
    const w: { ts: number; label: string }[] = [];
    const start = new Date(lo); start.setHours(0, 0, 0, 0);
    for (let ts = start.getTime(); ts <= hi; ts += 7 * DAY) {
      w.push({ ts, label: new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
    }
    return { min: lo, max: hi, weeks: w };
  }, [items]);

  if (items.length === 0) {
    return <p className="rounded-xl border bg-card p-12 text-center text-sm text-muted-foreground">No tasks with dates to plot.</p>;
  }

  const span = max - min;
  const pct = (ts: number) => ((ts - min) / span) * 100;
  const today = Date.now();

  const statusColor = (s: string) =>
    ({ COMPLETED: '#10b981', CLOSED: '#14b8a6', BLOCKED: '#ef4444', WAITING: '#f59e0b', IN_PROGRESS: '#6366f1' }[s] ?? '#3b82f6');

  return (
    <div className="overflow-x-auto rounded-xl border bg-card p-4 shadow-sm scrollbar-thin">
      <div className="min-w-[800px]">
        {/* header scale */}
        <div className="relative mb-2 ml-56 h-6 border-b">
          {weeks.map((w) => (
            <span key={w.ts} className="absolute -translate-x-1/2 text-[10px] text-muted-foreground" style={{ left: `${pct(w.ts)}%` }}>
              {w.label}
            </span>
          ))}
        </div>
        <div className="space-y-1.5">
          {items.map((t) => (
            <div key={t.id} className="flex items-center gap-2">
              <Link href={`/tasks/${t.id}`} className="w-56 shrink-0 truncate text-sm font-medium hover:text-primary" title={t.title}>
                <span className="mr-1 text-xs text-muted-foreground">TF-{t.taskNumber}</span>
                {t.title}
              </Link>
              <div className="relative h-7 flex-1 rounded bg-muted/40">
                {today >= min && today <= max && (
                  <span className="absolute inset-y-0 w-px bg-red-400/70" style={{ left: `${pct(today)}%` }} />
                )}
                <Link
                  href={`/tasks/${t.id}`}
                  className={cn('absolute inset-y-1 flex items-center overflow-hidden rounded-md px-2 text-[10px] font-semibold text-white transition-opacity hover:opacity-80')}
                  style={{
                    left: `${pct(t.start)}%`,
                    width: `${Math.max(pct(t.end) - pct(t.start), 2)}%`,
                    backgroundColor: statusColor(t.status),
                  }}
                  title={`${t.title} · ${formatDate(t.startDate)} → ${formatDate(t.dueDate)}`}
                >
                  <span className="truncate">{t.completionPct}%</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
