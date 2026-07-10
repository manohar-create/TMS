import { AlertTriangle, ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

const PRIORITY_CONFIG: Record<string, { icon: React.ElementType; className: string }> = {
  CRITICAL: { icon: AlertTriangle, className: 'text-red-600' },
  HIGH: { icon: ArrowUp, className: 'text-orange-500' },
  MEDIUM: { icon: Minus, className: 'text-amber-500' },
  LOW: { icon: ArrowDown, className: 'text-emerald-600' },
};

export function PriorityBadge({ priority, className }: { priority: string; className?: string }) {
  const config = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.MEDIUM;
  const Icon = config.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', config.className, className)}>
      <Icon className="h-3.5 w-3.5" />
      {priority.charAt(0) + priority.slice(1).toLowerCase()}
    </span>
  );
}
