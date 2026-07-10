'use client';

import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useToastStore } from './toast-store';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'animate-slide-up rounded-xl border border-border bg-card p-4 shadow-elevated',
            t.variant === 'destructive' && 'border-destructive/40',
            t.variant === 'success' && 'border-success/40',
          )}
        >
          <div className="flex items-start gap-3">
            {t.variant === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />}
            {t.variant === 'destructive' && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />}
            <div className="flex-1">
              <p className="text-sm font-medium">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-muted-foreground">{t.description}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
