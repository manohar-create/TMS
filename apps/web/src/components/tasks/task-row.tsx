import Link from 'next/link';
import { MessageSquare, Paperclip } from 'lucide-react';
import { StatusBadge } from '@/components/shared/status-badge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { formatDate, isOverdue } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

export function TaskRow({ task }: { task: Task }) {
  const overdue = isOverdue(task.dueDate, task.status);
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="flex flex-col gap-2 rounded-lg border border-border/70 bg-card p-3 transition-colors hover:border-primary/50 hover:bg-accent/30 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="shrink-0 text-xs font-mono text-muted-foreground">{task.taskNumber}</span>
        <div className="min-w-0">
          <p className="truncate font-medium">{task.title}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {task.project && <span>{task.project.name}</span>}
            {task.isTeamTask && task.team && <span className="text-primary">· {task.team.name} (Team task)</span>}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        <span className={cn('text-xs', overdue ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
          {formatDate(task.dueDate)}
        </span>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {(task._count?.comments ?? 0) > 0 && (
            <span className="flex items-center gap-0.5">
              <MessageSquare className="h-3.5 w-3.5" /> {task._count?.comments}
            </span>
          )}
          {(task._count?.attachments ?? 0) > 0 && (
            <span className="flex items-center gap-0.5">
              <Paperclip className="h-3.5 w-3.5" /> {task._count?.attachments}
            </span>
          )}
        </div>
        <UserAvatar name={task.assignee?.name} imageUrl={task.assignee?.profilePictureUrl} />
      </div>
    </Link>
  );
}
