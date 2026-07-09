'use client';

import { cn, initials } from '@/lib/utils';

const PALETTE = [
  'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500',
  'bg-sky-500', 'bg-violet-500', 'bg-teal-500', 'bg-orange-500',
];

export function Avatar({
  name,
  src,
  className,
  size = 'md',
}: {
  name?: string | null;
  src?: string | null;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const sizes = { xs: 'h-5 w-5 text-[9px]', sm: 'h-7 w-7 text-[10px]', md: 'h-8 w-8 text-xs', lg: 'h-14 w-14 text-lg' };
  const colorIdx = (name ?? '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name ?? ''} className={cn('rounded-full object-cover', sizes[size], className)} />;
  }
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        PALETTE[colorIdx],
        sizes[size],
        className,
      )}
      title={name ?? undefined}
    >
      {initials(name)}
    </span>
  );
}
