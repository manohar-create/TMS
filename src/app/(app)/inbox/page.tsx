"use client";

import * as React from "react";
import { toast } from "sonner";
import { Mail, MessageSquare, Loader2, Sparkles, Check, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/client";
import { parseJSON, relativeTime } from "@/lib/utils";

interface InboxItem {
  id: string; subject: string; body?: string | null; sender?: string | null; source: string;
  detected?: string | null; status: string; createdAt: string;
}

export default function InboxPage() {
  const [items, setItems] = React.useState<InboxItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    try { setItems(await api.get<InboxItem[]>("/api/inbox")); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  async function act(id: string, action: string) {
    setBusy(id);
    try {
      await api.post("/api/inbox", { id, action });
      toast.success(action === "convert" ? "Task created and linked" : "Message ignored");
      load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setBusy(null); }
  }

  async function simulate() {
    await api.post("/api/inbox", { action: "simulate" });
    toast.success("Simulated a new inbound message");
    load();
  }

  const suggested = items.filter((i) => i.status === "SUGGESTED");
  const processed = items.filter((i) => i.status !== "SUGGESTED");

  return (
    <div>
      <PageHeader title="Integrations Inbox" description="AI-suggested tasks from Outlook emails and Microsoft Teams messages."
        actions={<Button variant="outline" onClick={simulate}><RefreshCw className="h-4 w-4" /> Simulate Message</Button>} />

      {loading ? (
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[var(--muted-foreground)]" /></div>
      ) : suggested.length === 0 && processed.length === 0 ? (
        <EmptyState icon={Mail} title="Inbox empty" description="Connect Outlook / Teams or simulate a message to see AI task suggestions." />
      ) : (
        <div className="space-y-6">
          {suggested.length > 0 && (
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-[var(--primary)]" /> Suggested Tasks</h3>
              <div className="space-y-3">
                {suggested.map((i) => {
                  const detected = parseJSON<{ keywords?: string[]; suggestedClient?: string; suggestedModule?: string }>(i.detected, {});
                  return (
                    <Card key={i.id}><CardContent className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
                            {i.source === "TEAMS" ? <MessageSquare className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="font-medium">{i.subject}</p>
                            <p className="text-xs text-[var(--muted-foreground)]">From {i.sender} · {i.source} · {relativeTime(i.createdAt)}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {(detected.keywords ?? []).map((k) => <Badge key={k} className="bg-[var(--muted)] text-[var(--muted-foreground)]">{k}</Badge>)}
                              {detected.suggestedClient && <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">New client: {detected.suggestedClient}</Badge>}
                              {detected.suggestedModule && <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">Module: {detected.suggestedModule}</Badge>}
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <Button size="sm" onClick={() => act(i.id, "convert")} disabled={busy === i.id}><Check className="h-4 w-4" /> Create Task</Button>
                          <Button size="sm" variant="outline" onClick={() => act(i.id, "ignore")} disabled={busy === i.id}><X className="h-4 w-4" /> Ignore</Button>
                        </div>
                      </div>
                    </CardContent></Card>
                  );
                })}
              </div>
            </div>
          )}

          {processed.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold">Processed</h3>
              <div className="space-y-2">
                {processed.map((i) => (
                  <div key={i.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-sm">
                    <div className="flex items-center gap-2">
                      {i.source === "TEAMS" ? <MessageSquare className="h-4 w-4 text-[var(--muted-foreground)]" /> : <Mail className="h-4 w-4 text-[var(--muted-foreground)]" />}
                      <span>{i.subject}</span>
                    </div>
                    <Badge className={i.status === "CONVERTED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}>{i.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
