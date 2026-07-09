import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  NEW: 'bg-slate-500/15 text-slate-500',
  OPEN: 'bg-sky-500/15 text-sky-600',
  ASSIGNED: 'bg-indigo-500/15 text-indigo-600',
  IN_PROGRESS: 'bg-amber-500/15 text-amber-600',
  WAITING: 'bg-orange-500/15 text-orange-600',
  BLOCKED: 'bg-rose-500/15 text-rose-600',
  COMPLETED: 'bg-emerald-500/15 text-emerald-600',
  CLOSED: 'bg-emerald-600/15 text-emerald-700',
  REJECTED: 'bg-red-500/15 text-red-600',
  CANCELLED: 'bg-gray-500/15 text-gray-500',
  PLANNING: 'bg-slate-500/15 text-slate-500',
  ACTIVE: 'bg-emerald-500/15 text-emerald-600',
  ON_HOLD: 'bg-amber-500/15 text-amber-600',
  DELAYED: 'bg-rose-500/15 text-rose-600',
};

const STATUS_LABELS: Record<string, string> = {
  IN_PROGRESS: 'In Progress',
  ON_HOLD: 'On Hold',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <Badge className={cn('border-transparent font-medium', STATUS_STYLES[status] ?? 'bg-muted text-muted-foreground', className)}>
      {STATUS_LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}
