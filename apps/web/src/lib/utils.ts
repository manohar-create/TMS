import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function formatDate(date?: string | Date | null, opts: Intl.DateTimeFormatOptions = {}) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...opts });
}

export function formatDateTime(date?: string | Date | null) {
  if (!date) return '—';
  return new Date(date).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export function isOverdue(dueDate?: string | Date | null, status?: string) {
  if (!dueDate || status === 'COMPLETED' || status === 'CLOSED' || status === 'CANCELLED') return false;
  return new Date(dueDate) < new Date();
}
