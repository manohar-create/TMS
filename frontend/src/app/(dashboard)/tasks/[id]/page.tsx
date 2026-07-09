"use client";

import { use } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { StatusBadge, PriorityDot } from "@/components/ui/status-badge";
import { ArrowLeft, MessageSquare, CheckSquare } from "lucide-react";
import Link from "next/link";
import { formatDate, formatDateTime } from "@/lib/utils";
import { useState } from "react";
import { toast } from "sonner";

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [comment, setComment] = useState("");
  const queryClient = useQueryClient();

  const { data: task, isLoading } = useQuery({
    queryKey: ["task", id],
    queryFn: () => tasksApi.get(id).then((r) => r.data),
  });

  const commentMutation = useMutation({
    mutationFn: (content: string) => tasksApi.addComment(id, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", id] });
      setComment("");
      toast.success("Comment added");
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  if (!task) return <p>Task not found</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/tasks"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm text-muted-foreground">#{task.taskNumber}</span>
            <h1 className="text-2xl font-bold">{task.title}</h1>
            <StatusBadge status={task.status} />
            <PriorityDot priority={task.priority} />
          </div>
          <p className="text-muted-foreground mt-1">{task.project?.name} {task.entity && `· ${task.entity.name}`}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{task.description || "No description provided"}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2">
              <MessageSquare className="h-5 w-5" /><CardTitle>Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(task.comments || []).map((c: { id: string; content: string; createdAt: string; user: { name: string } }) => (
                <div key={c.id} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                    {c.user.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{c.user.name} <span className="text-xs text-muted-foreground font-normal">{formatDateTime(c.createdAt)}</span></p>
                    <p className="text-sm mt-1">{c.content}</p>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <Input placeholder="Add a comment..." value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && comment && commentMutation.mutate(comment)} />
                <Button onClick={() => comment && commentMutation.mutate(comment)} disabled={!comment}>Send</Button>
              </div>
            </CardContent>
          </Card>

          {task.checklist?.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center gap-2">
                <CheckSquare className="h-5 w-5" /><CardTitle>Checklist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {task.checklist.map((item: { id: string; title: string; completed: boolean }) => (
                    <label key={item.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={item.completed} readOnly className="rounded" />
                      <span className={item.completed ? "line-through text-muted-foreground" : ""}>{item.title}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Activity Timeline</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(task.activityLogs || []).map((a: { id: string; description: string; createdAt: string; user?: { name: string } }) => (
                  <div key={a.id} className="flex gap-3 text-sm">
                    <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                    <div>
                      <p>{a.description}</p>
                      <p className="text-xs text-muted-foreground">{a.user?.name} · {formatDateTime(a.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Assignee</span><span className="font-medium">{task.assignee?.name || "Unassigned"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Reporter</span><span className="font-medium">{task.reporter?.name || "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Source</span><span className="font-medium">{task.source?.replace(/_/g, " ")}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Start Date</span><span>{formatDate(task.startDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Due Date</span><span>{formatDate(task.dueDate)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Est. Hours</span><span>{task.estimatedHours || "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Actual Hours</span><span>{task.actualHours || 0}</span></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Progress</CardTitle></CardHeader>
            <CardContent>
              <div className="flex justify-between text-sm mb-2">
                <span>Completion</span>
                <span className="font-semibold">{task.completionPct}%</span>
              </div>
              <Progress value={task.completionPct} className="h-3" />
            </CardContent>
          </Card>

          {task.subtasks?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Subtasks</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {task.subtasks.map((s: { id: string; title: string; status: string }) => (
                    <Link key={s.id} href={`/tasks/${s.id}`} className="flex items-center justify-between p-2 rounded hover:bg-muted/50 text-sm">
                      <span>{s.title}</span>
                      <StatusBadge status={s.status} />
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
