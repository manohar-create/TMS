import { Badge } from "./badge";
import { STATUS_COLORS, PRIORITY_COLORS, labelize } from "@/lib/enums";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status?: string | null; className?: string }) {
  if (!status) return null;
  return (
    <Badge className={cn(STATUS_COLORS[status] ?? "bg-[var(--muted)] text-[var(--muted-foreground)]", className)}>
      {labelize(status)}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: { priority?: string | null; className?: string }) {
  if (!priority) return null;
  const dot: Record<string, string> = {
    CRITICAL: "bg-red-500",
    HIGH: "bg-orange-500",
    MEDIUM: "bg-blue-500",
    LOW: "bg-slate-400",
  };
  return (
    <Badge className={cn(PRIORITY_COLORS[priority] ?? "bg-[var(--muted)]", "gap-1.5", className)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[priority])} />
      {labelize(priority)}
    </Badge>
  );
}
