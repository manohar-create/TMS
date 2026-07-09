"use client";

import * as React from "react";
import Link from "next/link";
import { MessageSquare, CheckSquare } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PriorityBadge } from "@/components/ui/tags";
import { KANBAN_COLUMNS, STATUS_COLORS, labelize } from "@/lib/enums";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import type { TaskCard } from "./types";

export function Kanban({ tasks, onMove }: { tasks: TaskCard[]; onMove: (taskId: string, status: string) => void }) {
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [overCol, setOverCol] = React.useState<string | null>(null);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {KANBAN_COLUMNS.map((col) => {
        const items = tasks.filter((t) => t.status === col);
        return (
          <div
            key={col}
            className={cn(
              "flex w-72 shrink-0 flex-col rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 transition",
              overCol === col && "ring-2 ring-[var(--ring)]",
            )}
            onDragOver={(e) => { e.preventDefault(); setOverCol(col); }}
            onDragLeave={() => setOverCol((c) => (c === col ? null : c))}
            onDrop={() => {
              if (dragId) onMove(dragId, col);
              setDragId(null);
              setOverCol(null);
            }}
          >
            <div className="flex items-center justify-between p-3">
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS_COLORS[col])}>{labelize(col)}</span>
              <span className="text-xs text-[var(--muted-foreground)]">{items.length}</span>
            </div>
            <div className="flex-1 space-y-2 px-2 pb-2">
              {items.map((t) => (
                <Link
                  key={t.id}
                  href={`/tasks/${t.id}`}
                  draggable
                  onDragStart={() => setDragId(t.id)}
                  onDragEnd={() => setDragId(null)}
                  className={cn(
                    "block cursor-grab rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 shadow-sm transition hover:shadow-md active:cursor-grabbing",
                    dragId === t.id && "opacity-50",
                  )}
                >
                  <p className="text-sm font-medium leading-snug">{t.title}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[var(--muted-foreground)]">{t.code}</span>
                    <PriorityBadge priority={t.priority} className="scale-90" />
                  </div>
                  {t.project && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <span className="h-2 w-2 rounded-full" style={{ background: t.project.color ?? "#6366f1" }} />
                      <span className="truncate">{t.project.name}</span>
                    </div>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                      {t._count.comments > 0 && <span className="flex items-center gap-0.5"><MessageSquare className="h-3 w-3" />{t._count.comments}</span>}
                      {t._count.checklist > 0 && <span className="flex items-center gap-0.5"><CheckSquare className="h-3 w-3" />{t._count.checklist}</span>}
                      {t.dueDate && <span className={cn(isOverdue(t.dueDate, t.status) && "text-red-500")}>{formatDate(t.dueDate)}</span>}
                    </div>
                    {t.assignee && <Avatar name={t.assignee.name} src={t.assignee.profilePicture} size={22} />}
                  </div>
                </Link>
              ))}
              {items.length === 0 && <p className="px-2 py-4 text-center text-xs text-[var(--muted-foreground)]">Drop tasks here</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
