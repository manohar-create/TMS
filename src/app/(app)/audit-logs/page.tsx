"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, ScrollText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/client";
import { formatDateTime } from "@/lib/utils";
import { labelize } from "@/lib/enums";

interface Log {
  id: string; action: string; entityType: string; summary: string; ipAddress?: string | null;
  oldValue?: string | null; newValue?: string | null; createdAt: string;
  user?: { name: string; profilePicture?: string | null } | null;
}

const ACTION_COLORS: Record<string, string> = {
  CREATE: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  UPDATE: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  DELETE: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  STATUS_CHANGE: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  LOGIN: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  COMMENT: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
};

export default function AuditLogsPage() {
  const [logs, setLogs] = React.useState<Log[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [entityType, setEntityType] = React.useState("");
  const [action, setAction] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (entityType) p.set("entityType", entityType);
      if (action) p.set("action", action);
      setLogs(await api.get<Log[]>(`/api/activities?${p.toString()}`));
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }, [entityType, action]);

  React.useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title="Audit Logs" description="Complete trail of who did what, and when." />
      <div className="mb-4 flex gap-2">
        <Select value={entityType} onChange={(e) => setEntityType(e.target.value)} className="w-auto">
          <option value="">All Entities</option>
          {["PROJECT", "TASK", "ENTITY", "TEAM", "USER"].map((e) => <option key={e} value={e}>{labelize(e)}</option>)}
        </Select>
        <Select value={action} onChange={(e) => setAction(e.target.value)} className="w-auto">
          <option value="">All Actions</option>
          {["CREATE", "UPDATE", "DELETE", "STATUS_CHANGE", "LOGIN", "COMMENT"].map((a) => <option key={a} value={a}>{labelize(a)}</option>)}
        </Select>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : logs.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit records" />
      ) : (
        <Card><CardContent className="p-0"><div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
              <tr><th className="p-3">User</th><th className="p-3">Action</th><th className="p-3">Entity</th><th className="p-3">Summary</th><th className="p-3">IP</th><th className="p-3">When</th></tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-[var(--border)]">
                  <td className="p-3"><div className="flex items-center gap-2"><Avatar name={l.user?.name} src={l.user?.profilePicture} size={24} /><span>{l.user?.name ?? "System"}</span></div></td>
                  <td className="p-3"><Badge className={ACTION_COLORS[l.action] ?? "bg-[var(--muted)]"}>{labelize(l.action)}</Badge></td>
                  <td className="p-3 text-[var(--muted-foreground)]">{labelize(l.entityType)}</td>
                  <td className="p-3">{l.summary}</td>
                  <td className="p-3 font-mono text-xs text-[var(--muted-foreground)]">{l.ipAddress ?? "—"}</td>
                  <td className="p-3 text-[var(--muted-foreground)]">{formatDateTime(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div></CardContent></Card>
      )}
    </div>
  );
}
