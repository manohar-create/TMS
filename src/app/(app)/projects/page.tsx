"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, FolderKanban, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge, PriorityBadge } from "@/components/ui/tags";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { ProjectFormModal } from "@/components/projects/project-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";

interface ProjectRow {
  id: string;
  name: string;
  code: string;
  customerName?: string | null;
  country?: string | null;
  status: string;
  priority: string;
  progress: number;
  color?: string | null;
  endDate?: string | null;
  manager?: { name: string; profilePicture?: string | null } | null;
  _count: { tasks: number; entities: number; members: number };
}

export default function ProjectsPage() {
  const user = useCurrentUser();
  const [projects, setProjects] = React.useState<ProjectRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      setProjects(await api.get<ProjectRow[]>("/api/projects"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      p.code.toLowerCase().includes(q.toLowerCase()) ||
      (p.customerName ?? "").toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Manage every implementation project in one place."
        actions={
          can(user.role, "project:create") && (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New Project
            </Button>
          )
        }
      />

      <div className="mb-4 flex max-w-sm items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3">
        <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search projects…"
          className="h-9 flex-1 bg-transparent text-sm outline-none"
        />
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={can(user.role, "project:create") ? "Create your first project to get started." : "You have not been added to any projects yet."}
          action={
            can(user.role, "project:create") && (
              <Button onClick={() => setOpen(true)}>
                <Plus className="h-4 w-4" /> New Project
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-white"
                        style={{ background: p.color ?? "#6366f1" }}
                      >
                        <FolderKanban className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold leading-tight">{p.name}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">{p.code}</p>
                      </div>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>

                  <p className="mt-3 text-sm text-[var(--muted-foreground)]">
                    {p.customerName ?? "—"} {p.country ? `· ${p.country}` : ""}
                  </p>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-[var(--muted-foreground)]">Progress</span>
                      <span className="font-medium">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} />
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                      <span>{p._count.tasks} tasks</span>
                      <span>{p._count.entities} entities</span>
                    </div>
                    <PriorityBadge priority={p.priority} />
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
                    <div className="flex items-center gap-2">
                      {p.manager && <Avatar name={p.manager.name} src={p.manager.profilePicture} size={22} />}
                      <span className="text-[var(--muted-foreground)]">{p.manager?.name ?? "Unassigned"}</span>
                    </div>
                    <span className="text-[var(--muted-foreground)]">Due {formatDate(p.endDate)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <ProjectFormModal open={open} onClose={() => setOpen(false)} onSaved={load} />
    </div>
  );
}
