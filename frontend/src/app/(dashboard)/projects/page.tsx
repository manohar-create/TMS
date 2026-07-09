"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/ui/status-badge";
import { Plus, Search, FolderKanban } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", customerName: "", country: "", description: "" });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["projects", search],
    queryFn: () => projectsApi.list({ search: search || undefined }).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => projectsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setShowCreate(false);
      setForm({ name: "", code: "", customerName: "", country: "", description: "" });
      toast.success("Project created with default implementation tasks");
    },
    onError: (err: unknown) => {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to create project");
    },
  });

  const projects = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground">Manage your implementation projects</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <Plus className="h-4 w-4" /> New Project
        </Button>
      </div>

      {showCreate && (
        <Card className="animate-slide-in">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Create New Project</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <Input placeholder="Project Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Project Code *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              <Input placeholder="Customer Name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              <Input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              <Input placeholder="Description" className="md:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={() => createMutation.mutate({ ...form, generateDefaultTasks: true })} disabled={!form.name || !form.code}>
                Create Project
              </Button>
              <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search projects..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p: {
            id: string; name: string; code: string; status: string; progress: number;
            country?: string; customerName?: string; color: string;
            manager?: { name: string }; _count: { tasks: number; members: number };
            startDate?: string; endDate?: string;
          }) => (
            <Link key={p.id} href={`/projects/${p.id}`}>
              <Card className="hover:shadow-lg transition-all cursor-pointer group h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: p.color + "20", color: p.color }}>
                      <FolderKanban className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold truncate group-hover:text-primary transition-colors">{p.name}</h3>
                      <p className="text-xs text-muted-foreground">{p.code}</p>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 line-clamp-2">{p.customerName || "No customer"} · {p.country || "—"}</p>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Progress</span>
                      <span className="font-medium">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} />
                  </div>
                  <div className="flex items-center justify-between mt-4 text-xs text-muted-foreground">
                    <span>{p._count.tasks} tasks · {p._count.members} members</span>
                    <span>{formatDate(p.endDate)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {!projects.length && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <FolderKanban className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No projects found. Create your first project to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
