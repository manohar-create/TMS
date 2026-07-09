import Link from 'next/link';
import { Building2, MapPin, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/shared/status-badge';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { formatDate } from '@/lib/utils';
import type { Project } from '@/lib/types';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="group h-full transition-all hover:-translate-y-0.5 hover:shadow-elevated">
        <CardContent className="flex h-full flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                style={{ backgroundColor: project.color ?? '#6366f1' }}
              >
                {project.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold leading-tight group-hover:text-primary">{project.name}</p>
                <p className="text-xs text-muted-foreground">{project.code}</p>
              </div>
            </div>
            <PriorityBadge priority={project.priority} />
          </div>

          {project.description && <p className="line-clamp-2 text-sm text-muted-foreground">{project.description}</p>}

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            {project.client && (
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" /> {project.client}
              </span>
            )}
            {project.country && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {project.country}
              </span>
            )}
            {project._count && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" /> {project._count.entities} entities
              </span>
            )}
          </div>

          <div className="mt-auto space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold">{project.progressPercent}%</span>
            </div>
            <Progress value={project.progressPercent} />
          </div>

          <div className="flex items-center justify-between border-t border-border/60 pt-3">
            <StatusBadge status={project.status} />
            <div className="flex items-center -space-x-2">
              {project.members?.slice(0, 4).map((m) => (
                <UserAvatar key={m.id} name={m.user.name} imageUrl={m.user.profilePictureUrl} className="border-2 border-card" />
              ))}
            </div>
          </div>
          {project.endDate && (
            <p className="text-[11px] text-muted-foreground">Due {formatDate(project.endDate)}</p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
