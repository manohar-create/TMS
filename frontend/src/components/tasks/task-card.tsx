'use client';

import Link from 'next/link';
import { Task } from '@/types';
import { PriorityBadge } from '@/components/common/priority-badge';
import { StatusBadge } from '@/components/common/status-badge';
import { ProgressBar } from '@/components/common/progress-bar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar, MessageSquare, Paperclip, CheckSquare, Clock, Mail, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isAfter, parseISO } from 'date-fns';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  draggable?: boolean;
  className?: string;
}

const sourceIcons: Record<string, React.ReactNode> = {
  email: <Mail className="w-3 h-3 text-blue-500" />,
  teams: <MessageCircle className="w-3 h-3 text-purple-500" />,
  manual: null,
  project: null,
};

export function TaskCard({ task, compact = false, draggable = false, className }: TaskCardProps) {
  const isOverdue = task.status !== 'completed' && task.status !== 'cancelled' && 
    isAfter(new Date(), parseISO(task.dueDate));
  
  const checklistCompleted = task.checklist?.filter(c => c.completed).length || 0;
  const checklistTotal = task.checklist?.length || 0;
  
  return (
    <Link href={`/tasks/${task.id}`}>
      <div className={cn(
        'bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-sm',
        'transition-all p-4 flex flex-col gap-3 group',
        draggable && 'task-card cursor-grab active:cursor-grabbing',
        isOverdue && 'border-red-200 dark:border-red-900/50',
        className
      )}>
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs text-muted-foreground font-mono">{task.taskId}</span>
              {sourceIcons[task.source]}
            </div>
            <p className={cn(
              'text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2',
              compact && 'line-clamp-1'
            )}>
              {task.title}
            </p>
          </div>
          <PriorityBadge priority={task.priority} showDot={false} className="flex-shrink-0 text-[10px] px-1.5" />
        </div>

        {/* Project */}
        {!compact && (
          <p className="text-xs text-muted-foreground truncate">{task.projectName}</p>
        )}

        {/* Progress */}
        {task.completionPercent > 0 && (
          <ProgressBar value={task.completionPercent} size="sm" showLabel />
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Assignee */}
            <Avatar className="w-6 h-6">
              <AvatarFallback className="text-[9px] font-bold bg-primary/10 text-primary">
                {task.assigneeName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            
            {/* Meta icons */}
            <div className="flex items-center gap-1.5 text-muted-foreground">
              {task.comments && task.comments.length > 0 && (
                <div className="flex items-center gap-0.5">
                  <MessageSquare className="w-3 h-3" />
                  <span className="text-[10px]">{task.comments.length}</span>
                </div>
              )}
              {checklistTotal > 0 && (
                <div className="flex items-center gap-0.5">
                  <CheckSquare className="w-3 h-3" />
                  <span className="text-[10px]">{checklistCompleted}/{checklistTotal}</span>
                </div>
              )}
              {task.attachments && task.attachments.length > 0 && (
                <Paperclip className="w-3 h-3" />
              )}
            </div>
          </div>

          {/* Due date */}
          <div className={cn(
            'flex items-center gap-1 text-[10px] font-medium',
            isOverdue ? 'text-red-500' : 'text-muted-foreground'
          )}>
            <Calendar className="w-3 h-3" />
            <span>{format(new Date(task.dueDate), 'MMM d')}</span>
          </div>
        </div>

        {/* Tags */}
        {!compact && task.tags && task.tags.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap">
            {task.tags.slice(0, 3).map(tag => (
              <span key={tag} className="px-1.5 py-0.5 bg-muted rounded text-[10px] text-muted-foreground">
                {tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="text-[10px] text-muted-foreground">+{task.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
