'use client';

import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  className?: string;
  suffix?: string;
}

const colorMap = {
  blue: 'from-blue-500 to-blue-600',
  green: 'from-emerald-500 to-emerald-600',
  yellow: 'from-amber-500 to-amber-600',
  red: 'from-red-500 to-red-600',
  purple: 'from-purple-500 to-purple-600',
  indigo: 'from-indigo-500 to-indigo-600',
};

const bgColorMap = {
  blue: 'bg-blue-50 dark:bg-blue-950/30',
  green: 'bg-emerald-50 dark:bg-emerald-950/30',
  yellow: 'bg-amber-50 dark:bg-amber-950/30',
  red: 'bg-red-50 dark:bg-red-950/30',
  purple: 'bg-purple-50 dark:bg-purple-950/30',
  indigo: 'bg-indigo-50 dark:bg-indigo-950/30',
};

const textColorMap = {
  blue: 'text-blue-600 dark:text-blue-400',
  green: 'text-emerald-600 dark:text-emerald-400',
  yellow: 'text-amber-600 dark:text-amber-400',
  red: 'text-red-600 dark:text-red-400',
  purple: 'text-purple-600 dark:text-purple-400',
  indigo: 'text-indigo-600 dark:text-indigo-400',
};

export function StatCard({ title, value, icon: Icon, trend, color = 'blue', className, suffix }: StatCardProps) {
  const TrendIcon = trend 
    ? trend.value > 0 ? TrendingUp : trend.value < 0 ? TrendingDown : Minus 
    : null;
  
  return (
    <div className={cn(
      'bg-card rounded-xl border border-border p-5 card-hover animate-fade-in-up',
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-1 mt-2">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
          </div>
          {trend && TrendIcon && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-xs font-medium',
              trend.value > 0 ? 'text-emerald-600' : trend.value < 0 ? 'text-red-500' : 'text-muted-foreground'
            )}>
              <TrendIcon className="w-3 h-3" />
              <span>{Math.abs(trend.value)}% {trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn(
          'w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0',
          bgColorMap[color]
        )}>
          <Icon className={cn('w-5 h-5', textColorMap[color])} />
        </div>
      </div>
    </div>
  );
}
