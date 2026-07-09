"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { CalendarView } from "@/components/tasks/calendar-view";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/client";
import type { TaskCard } from "@/components/tasks/types";

export default function CalendarPage() {
  const [tasks, setTasks] = React.useState<TaskCard[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get<TaskCard[]>("/api/tasks").then(setTasks).catch((e) => toast.error(e instanceof Error ? e.message : "Failed")).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Calendar" description="Tasks, milestones and deadlines by due date." />
      {loading ? <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div> : <CalendarView tasks={tasks} />}
    </div>
  );
}
