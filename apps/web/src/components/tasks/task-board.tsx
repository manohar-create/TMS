'use client';

import { CalendarDays, MessageSquare, Paperclip } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { KANBAN_COLUMNS, PRIORITY_DOT } from '@/lib/constants';
import { cn, formatDate, isOverdue } from '@/lib/utils';

export function TaskBoard({ tasks, onChanged }: { tasks: any[]; onChanged: () => void }) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<string | null>(null);

  const drop = async (status: string) => {
    setOverCol(null);
    if (!dragId) return;
    const task = tasks.find((t) => t.id === dragId);
    setDragId(null);
    if (!task || task.status === status) return;
    try {
      await api(`/tasks/${task.id}`, { method: 'PATCH', json: { status } });
      onChanged();
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin">
      {KANBAN_COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div
            key={col.key}
            onDragOver={(e) => { e.preventDefault(); setOverCol(col.key); }}
            onDragLeave={() => setOverCol((c) => (c === col.key ? null : c))}
            onDrop={() => drop(col.key)}
            className={cn(
              'flex w-72 shrink-0 flex-col rounded-xl border bg-muted/40 transition-colors',
              overCol === col.key && 'border-primary bg-accent',
            )}
          >
            <div className="flex items-center justify-between px-3 py-2.5">
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {colTasks.length}
              </span>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-2 pb-2 scrollbar-thin" style={{ maxHeight: '65vh' }}>
              {colTasks.map((t) => (
                <Link
                  key={t.id}
                  href={`/tasks/${t.id}`}
                  draggable
                  onDragStart={() => setDragId(t.id)}
                  onDragEnd={() => setDragId(null)}
                  className={cn(
                    'block cursor-grab rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md active:cursor-grabbing',
                    dragId === t.id && 'opacity-50',
                  )}
                >
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className={cn('h-2 w-2 rounded-full', PRIORITY_DOT[t.priority])} />
                    <span className="text-[11px] font-medium text-muted-foreground">TF-{t.taskNumber}</span>
                    {t.project && (
                      <Badge className="ml-auto max-w-28 truncate text-[10px]" style={{ backgroundColor: `${t.project.color}20`, color: t.project.color }}>
                        {t.project.code ?? t.project.name}
                      </Badge>
                    )}
                  </div>
                  <p className="mb-2 text-sm font-medium leading-snug">{t.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {t.dueDate && (
                      <span className={cn('flex items-center gap-1', isOverdue(t) && 'font-medium text-red-500')}>
                        <CalendarDays className="h-3 w-3" /> {formatDate(t.dueDate, { year: undefined })}
                      </span>
                    )}
                    {t._count?.comments > 0 && (
                      <span className="flex items-center gap-0.5"><MessageSquare className="h-3 w-3" /> {t._count.comments}</span>
                    )}
                    {t._count?.attachments > 0 && (
                      <span className="flex items-center gap-0.5"><Paperclip className="h-3 w-3" /> {t._count.attachments}</span>
                    )}
                    {t.assignee && <Avatar name={t.assignee.name} size="xs" className="ml-auto" />}
                  </div>
                </Link>
              ))}
              {colTasks.length === 0 && (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">Drop tasks here</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
