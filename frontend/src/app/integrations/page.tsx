'use client';

import { useState } from 'react';
import { AppLayout } from '@/components/layout/app-layout';
import { PageHeader } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Zap, Mail, MessageSquare, Shield, Check, X, ExternalLink, RefreshCw, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const integrations = [
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description: 'Automatically create tasks from emails containing action items, deadlines, or follow-ups.',
    icon: Mail,
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    features: ['Auto-task creation from emails', 'AI keyword detection', 'Attachment import', 'Sender/recipient capture'],
    status: 'available',
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    description: 'Convert Teams messages into tasks with one click. Link tasks back to conversations.',
    icon: MessageSquare,
    color: 'text-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-950/30',
    features: ['One-click task creation', 'Message linking', 'Team notifications', 'Action item detection'],
    status: 'available',
  },
  {
    id: 'azure_ad',
    name: 'Microsoft Azure AD',
    description: 'Single Sign-On with Azure Active Directory. Sync users automatically.',
    icon: Shield,
    color: 'text-sky-500',
    bg: 'bg-sky-50 dark:bg-sky-950/30',
    features: ['SSO authentication', 'User sync', 'Group mapping', 'MFA support'],
    status: 'available',
  },
  {
    id: 'graph_api',
    name: 'Microsoft Graph API',
    description: 'Deep integration with Microsoft 365 suite for data sync and automation.',
    icon: Zap,
    color: 'text-indigo-500',
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    features: ['Calendar sync', 'SharePoint integration', 'OneDrive file access', 'People API'],
    status: 'coming_soon',
  },
];

function IntegrationsContent() {
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const handleConnect = async (id: string) => {
    setLoading(p => ({ ...p, [id]: true }));
    await new Promise(r => setTimeout(r, 1500));
    setConnected(p => ({ ...p, [id]: !p[id] }));
    toast.success(connected[id] ? `${id} disconnected` : `${id} connected successfully!`);
    setLoading(p => ({ ...p, [id]: false }));
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Integrations" description="Connect external services to enhance your workflow" icon={Zap}>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4" />Request Integration
        </Button>
      </PageHeader>

      {/* Email Suggested Tasks Banner */}
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">Email Integration - AI Task Suggestion Preview</p>
            <p className="text-xs text-muted-foreground mt-1">When connected, emails like the one below will automatically suggest task creation:</p>
            <div className="mt-3 p-3 bg-white dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-700">
              <p className="text-xs font-mono text-foreground">
                <strong>From:</strong> client@globalcorp.com<br/>
                <strong>Subject:</strong> New Module Request - Time & Attendance<br/>
                <strong>Body:</strong> "Please add the Time & Attendance module to the scope. <span className="bg-yellow-200 dark:bg-yellow-800/50 px-0.5">Action required by</span> end of month..."
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Button size="sm" className="h-7 text-xs gradient-primary border-0 text-white">Create Task</Button>
                <Button size="sm" variant="outline" className="h-7 text-xs">Ignore</Button>
                <span className="text-xs text-muted-foreground">AI detected: Action item + deadline</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map(integration => {
          const Icon = integration.icon;
          const isConnected = connected[integration.id];
          const isLoading = loading[integration.id];
          const isComingSoon = integration.status === 'coming_soon';

          return (
            <div key={integration.id} className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={cn('w-14 h-14 rounded-xl flex items-center justify-center', integration.bg)}>
                    <Icon className={cn('w-7 h-7', integration.color)} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-base font-bold text-foreground">{integration.name}</p>
                      {isComingSoon && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 text-[10px] font-semibold rounded-full">
                          Coming Soon
                        </span>
                      )}
                      {isConnected && (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 text-[10px] font-semibold rounded-full flex items-center gap-1">
                          <Check className="w-2.5 h-2.5" />Connected
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{integration.description}</p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Features</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {integration.features.map(feature => (
                    <div key={feature} className="flex items-center gap-1.5 text-xs text-foreground">
                      <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-border">
                {isComingSoon ? (
                  <Button disabled variant="outline" size="sm">Coming Soon</Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleConnect(integration.id)}
                      disabled={isLoading}
                      className={cn(isConnected ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100' : 'gradient-primary border-0 text-white hover:opacity-90')}
                      variant={isConnected ? 'outline' : 'default'}
                    >
                      {isLoading ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : isConnected ? (
                        <><X className="w-3.5 h-3.5 mr-1" />Disconnect</>
                      ) : (
                        <>Connect</>
                      )}
                    </Button>
                    {isConnected && (
                      <Button variant="ghost" size="sm" className="gap-1 text-xs">
                        <ExternalLink className="w-3 h-3" />Configure
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function IntegrationsPage() {
  return <AppLayout><IntegrationsContent /></AppLayout>;
}
