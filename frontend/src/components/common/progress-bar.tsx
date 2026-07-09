import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'danger';
}

const colorMap = {
  primary: 'from-indigo-500 to-violet-500',
  success: 'from-emerald-500 to-teal-500',
  warning: 'from-amber-400 to-orange-500',
  danger: 'from-red-500 to-rose-500',
};

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export function ProgressBar({ value, max = 100, className, showLabel = false, size = 'md', color = 'primary' }: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const displayColor = percentage >= 80 ? 'success' : percentage >= 50 ? 'primary' : percentage >= 25 ? 'warning' : 'danger';
  const gradientClass = colorMap[color === 'primary' ? displayColor : color];

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn(
        'flex-1 bg-muted rounded-full overflow-hidden',
        sizeMap[size]
      )}>
        <div
          className={cn(
            'h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out',
            gradientClass
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold text-muted-foreground w-10 text-right flex-shrink-0">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
