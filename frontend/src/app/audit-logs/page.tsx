'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { PageHeader } from '@/components/common/page-header';
import { Shield, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mockAuditLogs } from '@/lib/mock-data';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

function AuditLogsContent() {
  const logs = mockAuditLogs;

  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" description="Track all system activities and changes" icon={Shield}>
        <Button variant="outline" size="sm" className="gap-2">
          <Download className="w-4 h-4" />Export
        </Button>
      </PageHeader>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="border-b border-border">
                {['Time', 'User', 'Action', 'Entity Type', 'Entity', 'Changes', 'IP Address'].map(h => (
                  <th key={h} className="p-3 text-left text-xs font-semibold text-muted-foreground whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">
                    {format(new Date(log.createdAt), 'MMM d, h:mm a')}
                  </td>
                  <td className="p-3">
                    <p className="text-xs font-semibold text-foreground">{log.userName}</p>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize',
                      log.action === 'created' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' :
                      log.action === 'updated' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' :
                      log.action === 'deleted' ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400' :
                      'bg-muted text-muted-foreground'
                    )}>
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-muted-foreground capitalize">{log.entityType}</span>
                  </td>
                  <td className="p-3">
                    <p className="text-xs text-foreground max-w-[150px] truncate">{log.entityName}</p>
                  </td>
                  <td className="p-3">
                    {log.oldValue && log.newValue && (
                      <div className="text-xs">
                        {Object.keys(log.newValue).map(key => (
                          <div key={key} className="flex items-center gap-1">
                            <span className="text-muted-foreground line-through">{String((log.oldValue as Record<string, unknown>)[key])}</span>
                            <span className="text-emerald-600">→</span>
                            <span className="text-foreground">{String((log.newValue as Record<string, unknown>)[key])}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {!log.oldValue && log.newValue && (
                      <div className="text-xs text-muted-foreground">
                        {Object.entries(log.newValue as Record<string, unknown>).map(([k, v]) => (
                          <span key={k} className="mr-2">{k}: <span className="text-foreground">{String(v)}</span></span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <span className="text-xs font-mono text-muted-foreground">{log.ipAddress}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AuditLogsPage() {
  return <AppLayout><AuditLogsContent /></AppLayout>;
}
