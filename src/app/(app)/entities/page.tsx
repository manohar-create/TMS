"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/tags";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { EntityFormModal } from "@/components/entities/entity-form-modal";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";

interface EntityRow {
  id: string; name: string; code: string; country?: string | null; status: string;
  project?: { id: string; name: string; color?: string | null } | null;
  owner?: { name: string } | null;
  _count: { tasks: number };
}

export default function EntitiesPage() {
  const user = useCurrentUser();
  const [entities, setEntities] = React.useState<EntityRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [open, setOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    try { setEntities(await api.get<EntityRow[]>("/api/entities")); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title="Entities" description="Country / regional entities under each project."
        actions={can(user.role, "entity:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Entity</Button>} />

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : entities.length === 0 ? (
        <EmptyState icon={Building2} title="No entities yet" description="Entities represent countries or regional units within a project."
          action={can(user.role, "entity:create") && <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Entity</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entities.map((e) => (
            <Link key={e.id} href={`/entities/${e.id}`}>
              <Card className="h-full transition hover:shadow-md"><CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg text-white" style={{ background: e.project?.color ?? "#0ea5e9" }}>
                      <Building2 className="h-5 w-5" />
                    </div>
                    <div><p className="font-semibold">{e.name}</p><p className="text-xs text-[var(--muted-foreground)]">{e.code}</p></div>
                  </div>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-3 text-sm text-[var(--muted-foreground)]">{e.project?.name ?? "—"}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted-foreground)]">
                  <span>{e.country ?? "—"}</span><span>{e._count.tasks} tasks</span>
                </div>
              </CardContent></Card>
            </Link>
          ))}
        </div>
      )}

      <EntityFormModal open={open} onClose={() => setOpen(false)} onSaved={load} />
    </div>
  );
}
