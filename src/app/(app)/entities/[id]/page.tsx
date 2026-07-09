"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Building2, ArrowLeft, Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/tags";
import { EntityFormModal } from "@/components/entities/entity-form-modal";
import { TaskTable } from "@/app/(app)/projects/[id]/page";
import { useCurrentUser } from "@/components/providers";
import { can } from "@/lib/rbac";
import { api } from "@/lib/client";
import { formatDate } from "@/lib/utils";

interface EntityDetail {
  id: string; name: string; code: string; country?: string | null; timezone?: string | null;
  currency?: string | null; language?: string | null; status: string; description?: string | null;
  startDate?: string | null; endDate?: string | null;
  project?: { id: string; name: string; color?: string | null } | null;
  owner?: { id: string; name: string } | null;
  tasks: { id: string; code: string; title: string; status: string; priority: string; dueDate?: string | null; assignee?: { name: string; profilePicture?: string | null } | null }[];
}

export default function EntityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useCurrentUser();
  const [entity, setEntity] = React.useState<EntityDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [editOpen, setEditOpen] = React.useState(false);

  const load = React.useCallback(async () => {
    try { setEntity(await api.get<EntityDetail>(`/api/entities/${id}`)); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to load"); }
    finally { setLoading(false); }
  }, [id]);

  React.useEffect(() => { load(); }, [load]);

  async function del() {
    if (!confirm("Delete this entity?")) return;
    try { await api.del(`/api/entities/${id}`); toast.success("Entity deleted"); router.push("/entities"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to delete"); }
  }

  if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>;
  if (!entity) return <p>Entity not found.</p>;

  return (
    <div>
      <Link href="/entities" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"><ArrowLeft className="h-4 w-4" /> Back to Entities</Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl text-white" style={{ background: entity.project?.color ?? "#0ea5e9" }}><Building2 className="h-7 w-7" /></div>
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-bold">{entity.name}</h1><StatusBadge status={entity.status} /></div>
            <p className="text-sm text-[var(--muted-foreground)]">{entity.code} · <Link href={`/projects/${entity.project?.id}`} className="text-[var(--primary)] hover:underline">{entity.project?.name}</Link></p>
          </div>
        </div>
        <div className="flex gap-2">
          {can(user.role, "entity:edit") && <Button variant="outline" onClick={() => setEditOpen(true)}><Pencil className="h-4 w-4" /> Edit</Button>}
          {can(user.role, "entity:delete") && <Button variant="destructive" onClick={del}><Trash2 className="h-4 w-4" /> Delete</Button>}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1"><CardContent className="p-5">
          <h3 className="mb-3 font-semibold">Details</h3>
          <dl className="space-y-3 text-sm">
            <Row label="Country" value={entity.country ?? "—"} />
            <Row label="Timezone" value={entity.timezone ?? "—"} />
            <Row label="Currency" value={entity.currency ?? "—"} />
            <Row label="Language" value={entity.language ?? "—"} />
            <Row label="Owner" value={entity.owner?.name ?? "—"} />
            <Row label="Start" value={formatDate(entity.startDate)} />
            <Row label="End" value={formatDate(entity.endDate)} />
          </dl>
          {entity.description && <p className="mt-4 text-sm text-[var(--muted-foreground)]">{entity.description}</p>}
        </CardContent></Card>
        <div className="lg:col-span-2">
          <h3 className="mb-3 font-semibold">Tasks</h3>
          <TaskTable tasks={entity.tasks} />
        </div>
      </div>

      <EntityFormModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={load} initial={{
        id: entity.id, name: entity.name, code: entity.code, country: entity.country, timezone: entity.timezone,
        currency: entity.currency, language: entity.language, status: entity.status, ownerId: entity.owner?.id,
        description: entity.description, startDate: entity.startDate, endDate: entity.endDate,
      }} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between"><dt className="text-[var(--muted-foreground)]">{label}</dt><dd className="font-medium">{value}</dd></div>;
}
