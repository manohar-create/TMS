import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value?: string | Date | null) {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function statusColor(status: string) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    PLANNING: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    DELAYED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    COMPLETED: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    ON_HOLD: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    CANCELLED: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300',
    NEW: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
    OPEN: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    ASSIGNED: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    IN_PROGRESS: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    WAITING: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
    BLOCKED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    CLOSED: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
    REJECTED: 'bg-red-500/15 text-red-700 dark:text-red-300',
    CRITICAL: 'bg-red-500/15 text-red-700 dark:text-red-300',
    HIGH: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
    MEDIUM: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300',
    LOW: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  };
  return map[status] || 'bg-zinc-500/15 text-zinc-700';
}
