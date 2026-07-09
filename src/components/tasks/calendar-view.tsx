"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PRIORITY_COLORS } from "@/lib/enums";
import type { TaskCard } from "./types";

// Month calendar. Tasks appear on their due date (spec: show tasks with dates).
export function CalendarView({ tasks }: { tasks: TaskCard[] }) {
  const [cursor, setCursor] = React.useState(() => { const d = new Date(); d.setDate(1); return d; });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const byDay = React.useMemo(() => {
    const map = new Map<number, TaskCard[]>();
    for (const t of tasks) {
      if (!t.dueDate) continue;
      const d = new Date(t.dueDate);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        map.set(day, [...(map.get(day) || []), t]);
      }
    }
    return map;
  }, [tasks, year, month]);

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] p-4">
        <h3 className="font-semibold">{cursor.toLocaleString("en-US", { month: "long", year: "numeric" })}</h3>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month - 1, 1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => { const d = new Date(); d.setDate(1); setCursor(d); }}>Today</Button>
          <Button variant="outline" size="icon" onClick={() => setCursor(new Date(year, month + 1, 1))}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-[var(--border)] text-center text-xs font-medium text-[var(--muted-foreground)]">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="p-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, i) => {
          const isToday = day && today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
          const items = day ? byDay.get(day) || [] : [];
          return (
            <div key={i} className={cn("min-h-24 border-b border-r border-[var(--border)] p-1.5", !day && "bg-[var(--muted)]/30")}>
              {day && (
                <>
                  <div className={cn("mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs", isToday && "bg-[var(--primary)] font-bold text-white")}>{day}</div>
                  <div className="space-y-1">
                    {items.slice(0, 3).map((t) => (
                      <Link key={t.id} href={`/tasks/${t.id}`} className={cn("block truncate rounded px-1.5 py-0.5 text-[10px] font-medium", PRIORITY_COLORS[t.priority])} title={t.title}>
                        {t.title}
                      </Link>
                    ))}
                    {items.length > 3 && <p className="px-1 text-[10px] text-[var(--muted-foreground)]">+{items.length - 3} more</p>}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
