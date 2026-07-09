import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, value || 0));
  return (
    <div
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-[var(--primary)] transition-all duration-700 animate-grow",
          barClassName,
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
