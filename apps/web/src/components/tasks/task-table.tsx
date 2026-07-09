'use client';

import Link from 'next/link';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PRIORITY_COLORS, STATUS_COLORS, STATUS_LABELS } from '@/lib/constants';
import { cn, formatDate, isOverdue } from '@/lib/utils';

export function TaskTable({ tasks }: { tasks: any[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5 font-medium">ID</th>
            <th className="px-4 py-2.5 font-medium">Title</th>
            <th className="px-4 py-2.5 font-medium">Project</th>
            <th className="px-4 py-2.5 font-medium">Assignee</th>
            <th className="px-4 py-2.5 font-medium">Status</th>
            <th className="px-4 py-2.5 font-medium">Priority</th>
            <th className="px-4 py-2.5 font-medium">Due</th>
            <th className="px-4 py-2.5 font-medium">Progress</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className="border-b transition-colors last:border-0 hover:bg-accent/40">
              <td className="px-4 py-2.5 font-medium text-muted-foreground">TF-{t.taskNumber}</td>
              <td className="max-w-72 px-4 py-2.5">
                <Link href={`/tasks/${t.id}`} className="block truncate font-medium hover:text-primary hover:underline">
                  {t.title}
                </Link>
                {t.team && <span className="text-xs text-muted-foreground">👥 {t.team.name}</span>}
              </td>
              <td className="px-4 py-2.5">
                {t.project ? (
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: t.project.color }} />
                    <span className="max-w-32 truncate">{t.project.name}</span>
                  </span>
                ) : <span className="text-muted-foreground">—</span>}
              </td>
              <td className="px-4 py-2.5">
                {t.assignee ? (
                  <span className="flex items-center gap-2">
                    <Avatar name={t.assignee.name} size="xs" />
                    <span className="max-w-28 truncate">{t.assignee.name}</span>
                  </span>
                ) : <span className="text-muted-foreground">Unassigned</span>}
              </td>
              <td className="px-4 py-2.5">
                <Badge className={STATUS_COLORS[t.status]}>{STATUS_LABELS[t.status]}</Badge>
              </td>
              <td className="px-4 py-2.5">
                <Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge>
              </td>
              <td className={cn('whitespace-nowrap px-4 py-2.5', isOverdue(t) && 'font-medium text-red-500')}>
                {formatDate(t.dueDate)}
              </td>
              <td className="w-32 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Progress value={t.completionPct} className="h-1.5" />
                  <span className="text-xs text-muted-foreground">{t.completionPct}%</span>
                </div>
              </td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">No tasks found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
