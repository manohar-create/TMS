'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { Building2, MapPin, Globe, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';

function EntitiesContent() {
  const { entities, projects } = useAppStore();
  
  return (
    <div className="space-y-6">
      <PageHeader title="Entities" description={`${entities.length} entities across all projects`} icon={Building2} />
      
      {entities.length === 0 ? (
        <EmptyState icon={Building2} title="No entities found" description="Create entities within your projects to organize work by location or business unit" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {entities.map(entity => {
            const project = projects.find(p => p.id === entity.projectId);
            return (
              <div key={entity.id} className="bg-card rounded-xl border border-border p-5 card-hover">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {entity.code.slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{entity.name}</p>
                    <p className="text-xs text-muted-foreground">{entity.code}</p>
                  </div>
                  <span className={cn(
                    'ml-auto px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0',
                    entity.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-muted text-muted-foreground'
                  )}>
                    {entity.status}
                  </span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Globe className="w-3 h-3 flex-shrink-0" />
                    <span>{entity.country} · {entity.timezone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>💱 {entity.currency} · {entity.language}</span>
                  </div>
                  {entity.startDate && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3 flex-shrink-0" />
                      <span>{format(new Date(entity.startDate), 'MMM d')} – {entity.endDate ? format(new Date(entity.endDate), 'MMM d, yyyy') : 'Ongoing'}</span>
                    </div>
                  )}
                </div>

                {project && (
                  <div className="pt-3 border-t border-border">
                    <Link href={`/projects/${project.id}`} className="hover:text-primary">
                      <p className="text-xs font-semibold text-muted-foreground">Project:</p>
                      <p className="text-xs text-foreground truncate">{project.name}</p>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function EntitiesPage() {
  return <AppLayout><EntitiesContent /></AppLayout>;
}
