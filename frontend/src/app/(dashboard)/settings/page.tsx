"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import { Moon, Bell, Layout, Globe } from "lucide-react";
import { toast } from "sonner";

const WIDGETS = [
  "Total Projects", "Active Projects", "Delayed Projects", "Completed Projects",
  "Total Tasks", "Pending Tasks", "Overdue Tasks", "Today's Tasks",
  "High Priority Tasks", "Team Performance", "Personal Performance",
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const queryClient = useQueryClient();

  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.get().then((r) => r.data),
  });

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => settingsApi.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("Settings saved");
    },
  });

  const enabledWidgets: string[] = settings?.dashboardWidgets || WIDGETS;

  const toggleWidget = (widget: string) => {
    const updated = enabledWidgets.includes(widget)
      ? enabledWidgets.filter((w) => w !== widget)
      : [...enabledWidgets, widget];
    updateMutation.mutate({ dashboardWidgets: updated });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your workspace preferences</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Moon className="h-5 w-5" /><CardTitle>Appearance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Theme</p>
              <p className="text-xs text-muted-foreground">Switch between light and dark mode</p>
            </div>
            <div className="flex gap-2">
              {["light", "dark", "system"].map((t) => (
                <Button key={t} variant={theme === t ? "default" : "outline"} size="sm" onClick={() => setTheme(t)} className="capitalize">
                  {t}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Layout className="h-5 w-5" /><CardTitle>Dashboard Widgets</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Enable or disable dashboard widgets</p>
          <div className="grid gap-2 md:grid-cols-2">
            {WIDGETS.map((widget) => (
              <label key={widget} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  checked={enabledWidgets.includes(widget)}
                  onChange={() => toggleWidget(widget)}
                  className="rounded"
                />
                {widget}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Bell className="h-5 w-5" /><CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            {["Task Assigned", "Comment Added", "Due Tomorrow", "Task Completed", "Approval Required", "Overdue", "Project Updated"].map((n) => (
              <label key={n} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                <span>{n}</span>
                <input type="checkbox" defaultChecked className="rounded" />
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Globe className="h-5 w-5" /><CardTitle>Integrations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="font-medium text-sm">Microsoft Outlook</p>
              <p className="text-xs text-muted-foreground">Auto-create tasks from emails</p>
            </div>
            <Button variant="outline" size="sm">Connect</Button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="font-medium text-sm">Microsoft Teams</p>
              <p className="text-xs text-muted-foreground">Create tasks from Teams messages</p>
            </div>
            <Button variant="outline" size="sm">Connect</Button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="font-medium text-sm">Azure AD OAuth</p>
              <p className="text-xs text-muted-foreground">Single sign-on with Microsoft</p>
            </div>
            <Button variant="outline" size="sm">Configure</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
