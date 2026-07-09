'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('surface p-5', className)}>{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
}) {
  return (
    <div className="surface relative overflow-hidden p-5 animate-fadeUp">
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ background: accent || 'var(--brand)' }}
      />
      <p className="text-xs font-semibold uppercase tracking-[0.12em] muted">{label}</p>
      <p className="mt-3 font-display text-3xl">{value}</p>
      {hint ? <p className="mt-2 text-sm muted">{hint}</p> : null}
    </div>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex rounded-lg px-2.5 py-1 text-xs font-medium', className)}>
      {children}
    </span>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value || 0));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-500 animate-progress"
        style={{ width: `${safe}%`, ['--progress' as string]: `${safe}%` }}
      />
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="surface flex flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-display text-2xl">{title}</p>
      {description ? <p className="mt-2 max-w-md text-sm muted">{description}</p> : null}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
      <div
        className={cn(
          'surface my-8 w-full animate-fadeUp p-6 shadow-soft',
          wide ? 'max-w-3xl' : 'max-w-xl',
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl">{title}</h2>
          <button className="btn-ghost px-3 py-1.5" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
