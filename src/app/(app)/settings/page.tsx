"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Palette, LayoutGrid, Bell, Plug, ShieldCheck, Clock, Loader2, Sun, Moon, Check,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useCurrentUser, useTheme } from "@/components/providers";
import { CAPABILITIES } from "@/lib/rbac";
import { ROLES, ROLE_LABELS, labelize } from "@/lib/enums";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";

type Tab = "appearance" | "widgets" | "notifications" | "integrations" | "roles" | "workspace";

const WIDGETS: { key: string; label: string }[] = [
  { key: "stats", label: "Dashboard Stat Cards" },
  { key: "projectProgress", label: "Project Progress" },
  { key: "priority", label: "Priority Distribution" },
  { key: "monthly", label: "Monthly Performance" },
  { key: "status", label: "Task Completion" },
  { key: "country", label: "Country-wise Projects" },
  { key: "activities", label: "Recent Activity" },
  { key: "deadlines", label: "Upcoming Deadlines" },
];

const NOTIF_EVENTS = [
  "Task Assigned", "Comment Added", "Due Tomorrow", "Task Completed", "Approval Required", "Overdue", "Project Updated",
];

export default function SettingsPage() {
  const user = useCurrentUser();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = React.useState<Tab>("appearance");
  const [widgets, setWidgets] = React.useState<Record<string, boolean>>({});
  const [channels, setChannels] = React.useState<Record<string, boolean>>({ inApp: true, email: true, teams: false, push: false });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api.get<{ widgets?: Record<string, boolean>; channels?: Record<string, boolean> }>("/api/settings")
      .then((s) => { setWidgets(s.widgets ?? {}); if (s.channels) setChannels(s.channels); })
      .finally(() => setLoading(false));
  }, []);

  async function saveWidgets(next: Record<string, boolean>) {
    setWidgets(next);
    await api.patch("/api/settings", { widgets: next });
    toast.success("Widgets updated");
  }
  async function saveChannels(next: Record<string, boolean>) {
    setChannels(next);
    await api.patch("/api/settings", { channels: next });
  }

  const tabs: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "appearance", label: "Appearance", icon: Palette },
    { key: "widgets", label: "Dashboard Widgets", icon: LayoutGrid },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "integrations", label: "Integrations", icon: Plug },
    { key: "roles", label: "Roles & Permissions", icon: ShieldCheck },
    { key: "workspace", label: "Workspace", icon: Clock },
  ];

  return (
    <div>
      <PageHeader title="Settings" description="Manage your workspace preferences and configuration." />
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={cn("flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition", tab === t.key ? "bg-[var(--accent)] text-[var(--accent-foreground)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>

        <div>
          {loading ? <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div> : (
            <>
              {tab === "appearance" && (
                <Card><CardContent className="p-6">
                  <h3 className="font-semibold">Theme</h3>
                  <p className="mb-4 text-sm text-[var(--muted-foreground)]">Choose how TMS looks to you.</p>
                  <div className="grid max-w-md grid-cols-2 gap-4">
                    {(["light", "dark"] as const).map((t) => (
                      <button key={t} onClick={() => setTheme(t)}
                        className={cn("flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition", theme === t ? "border-[var(--primary)]" : "border-[var(--border)] hover:border-[var(--muted-foreground)]")}>
                        {t === "light" ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
                        <span className="text-sm font-medium capitalize">{t} mode</span>
                        {theme === t && <Check className="h-4 w-4 text-[var(--primary)]" />}
                      </button>
                    ))}
                  </div>
                </CardContent></Card>
              )}

              {tab === "widgets" && (
                <Card><CardContent className="p-6">
                  <h3 className="font-semibold">Dashboard Widgets</h3>
                  <p className="mb-4 text-sm text-[var(--muted-foreground)]">Toggle which widgets appear on your dashboard.</p>
                  <div className="space-y-2">
                    {WIDGETS.map((w) => (
                      <label key={w.key} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-sm">
                        <span>{w.label}</span>
                        <input type="checkbox" checked={widgets[w.key] !== false} onChange={(e) => saveWidgets({ ...widgets, [w.key]: e.target.checked })} className="h-4 w-4" />
                      </label>
                    ))}
                  </div>
                </CardContent></Card>
              )}

              {tab === "notifications" && (
                <div className="space-y-6">
                  <Card><CardContent className="p-6">
                    <h3 className="font-semibold">Channels</h3>
                    <p className="mb-4 text-sm text-[var(--muted-foreground)]">Where you receive notifications.</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {[["inApp", "In-App"], ["email", "Email"], ["teams", "Microsoft Teams"], ["push", "Push / Desktop"]].map(([k, label]) => (
                        <label key={k} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3 text-sm">
                          <span>{label}</span>
                          <input type="checkbox" checked={!!channels[k]} onChange={(e) => saveChannels({ ...channels, [k]: e.target.checked })} className="h-4 w-4" />
                        </label>
                      ))}
                    </div>
                  </CardContent></Card>
                  <Card><CardContent className="p-6">
                    <h3 className="font-semibold">Notify me when</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {NOTIF_EVENTS.map((e) => <span key={e} className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs text-[var(--accent-foreground)]">{e}</span>)}
                    </div>
                  </CardContent></Card>
                </div>
              )}

              {tab === "integrations" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "Microsoft Outlook", desc: "Auto-create tasks from emails containing action items, deadlines and follow-ups." },
                    { name: "Microsoft Teams", desc: "Suggest tasks from Teams messages and link them back to conversations." },
                    { name: "Microsoft Azure AD", desc: "Single sign-on with your organizational account (OAuth 2.0)." },
                    { name: "Azure Blob Storage", desc: "Store project, entity and task attachments securely." },
                  ].map((i) => (
                    <Card key={i.name}><CardContent className="p-5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{i.name}</h4>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-950 dark:text-amber-300">Not connected</span>
                      </div>
                      <p className="mt-2 text-sm text-[var(--muted-foreground)]">{i.desc}</p>
                      <Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("Configure credentials in .env to enable this integration.")}>Connect</Button>
                    </CardContent></Card>
                  ))}
                </div>
              )}

              {tab === "roles" && (
                <Card><CardContent className="p-0"><div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-[var(--border)] text-left text-xs text-[var(--muted-foreground)]">
                      <tr><th className="p-3">Capability</th>{ROLES.map((r) => <th key={r} className="p-3 text-center">{ROLE_LABELS[r]}</th>)}</tr>
                    </thead>
                    <tbody>
                      {Object.entries(CAPABILITIES).map(([cap, roles]) => (
                        <tr key={cap} className="border-b border-[var(--border)]">
                          <td className="p-3 font-medium">{labelize(cap.replace(":", " "))}</td>
                          {ROLES.map((r) => <td key={r} className="p-3 text-center">{(roles as readonly string[]).includes(r) ? "✅" : "—"}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div></CardContent></Card>
              )}

              {tab === "workspace" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Working Hours</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">Mon–Fri · 9:00 AM – 6:00 PM</p></CardContent></Card>
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Language</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">English (US)</p></CardContent></Card>
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Holiday Calendar</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">Regional holidays per entity timezone.</p></CardContent></Card>
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Automatic Backup</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">Daily database backups enabled.</p></CardContent></Card>
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Your Account</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">{user.name} · {ROLE_LABELS[user.role]}</p><p className="text-sm text-[var(--muted-foreground)]">{user.email}</p></CardContent></Card>
                  <Card><CardContent className="p-5"><h4 className="font-semibold">Two-Factor Authentication</h4><p className="mt-1 text-sm text-[var(--muted-foreground)]">Add an extra layer of security.</p><Button variant="outline" size="sm" className="mt-3" onClick={() => toast.info("2FA setup coming soon.")}>Enable 2FA</Button></CardContent></Card>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
