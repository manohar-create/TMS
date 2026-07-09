import { cn } from '@/lib/utils';
import type { TaskPriority } from '@/types';

const priorityConfig = {
  critical: { label: 'Critical', className: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400 border-red-200 dark:border-red-800' },
  high: { label: 'High', className: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-400 border-orange-200 dark:border-orange-800' },
  medium: { label: 'Medium', className: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
  low: { label: 'Low', className: 'bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400 border-green-200 dark:border-green-800' },
};

interface PriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
  showDot?: boolean;
}

export function PriorityBadge({ priority, className, showDot = true }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border',
      config.className,
      className
    )}>
      {showDot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {config.label}
    </span>
  );
}
