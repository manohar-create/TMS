"use client";

import { useQuery } from "@tanstack/react-query";
import { calendarApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import { startOfMonth, endOfMonth, format } from "date-fns";

export default function CalendarPage() {
  const now = new Date();
  const start = format(startOfMonth(now), "yyyy-MM-dd");
  const end = format(endOfMonth(now), "yyyy-MM-dd");

  const { data: events, isLoading } = useQuery({
    queryKey: ["calendar", start, end],
    queryFn: () => calendarApi.events(start, end).then((r) => r.data),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Calendar</h1>
        <p className="text-muted-foreground">{format(now, "MMMM yyyy")} — Tasks, milestones, and holidays</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>
      ) : (
        <div className="grid gap-3">
          {(events || []).map((e: { id: string; type: string; title: string; start: string; end?: string; status?: string; color?: string; project?: string }) => (
            <Card key={e.id}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: e.color || "#3B82F6" }} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{e.title}</p>
                  <p className="text-xs text-muted-foreground capitalize">{e.type} {e.project && `· ${e.project}`}</p>
                </div>
                <span className="text-xs text-muted-foreground">{formatDate(e.start)}</span>
                {e.status && <StatusBadge status={e.status} />}
              </CardContent>
            </Card>
          ))}
          {!events?.length && <p className="text-center py-12 text-muted-foreground">No events this month</p>}
        </div>
      )}
    </div>
  );
}
