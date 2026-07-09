'use client';

import Link from 'next/link';
import { Project } from '@/types';
import { StatusBadge } from '@/components/common/status-badge';
import { PriorityBadge } from '@/components/common/priority-badge';
import { ProgressBar } from '@/components/common/progress-bar';
import { Users, Calendar, DollarSign, MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useAppStore } from '@/store/app-store';
import { toast } from 'sonner';

interface ProjectCardProps {
  project: Project;
  onEdit?: (project: Project) => void;
  viewMode?: 'grid' | 'list';
}

export function ProjectCard({ project, onEdit, viewMode = 'grid' }: ProjectCardProps) {
  const { deleteProject, currentUser } = useAppStore();
  const canDelete = currentUser.role === 'super_admin';

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (canDelete) {
      deleteProject(project.id);
      toast.success('Project deleted successfully');
    }
  };

  if (viewMode === 'list') {
    return (
      <Link href={`/projects/${project.id}`}>
        <div className="flex items-center gap-4 p-4 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all group">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
            style={{ background: project.color }}>
            {project.code.slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">{project.name}</p>
              <StatusBadge status={project.status} type="project" />
              <PriorityBadge priority={project.priority} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{project.customerName} · {project.country}</p>
          </div>
          <div className="hidden md:flex items-center gap-6 flex-shrink-0">
            <div className="w-32">
              <ProgressBar value={project.progress} size="sm" showLabel />
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-foreground">{project.completedTasks}/{project.totalTasks}</p>
              <p className="text-xs text-muted-foreground">Tasks</p>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-foreground">{format(new Date(project.endDate), 'MMM d')}</p>
              <p className="text-xs text-muted-foreground">Due</p>
            </div>
          </div>
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => { e.preventDefault(); onEdit(project); }}
            >
              <Edit className="w-4 h-4" />
            </Button>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-md transition-all p-5 flex flex-col group card-hover">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
              style={{ background: project.color }}>
              {project.code.slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate">{project.name}</p>
              <p className="text-xs text-muted-foreground truncate">{project.code}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <StatusBadge status={project.status} type="project" />
            {(onEdit || canDelete) && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEdit && onEdit(project); }}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Customer & Country */}
        <div className="mb-3">
          <p className="text-xs text-muted-foreground">{project.customerName}</p>
          <p className="text-xs text-muted-foreground">{project.city ? `${project.city}, ` : ''}{project.country}</p>
        </div>

        {/* Priority */}
        <div className="mb-4">
          <PriorityBadge priority={project.priority} />
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-muted-foreground">Progress</span>
            <span className="text-xs font-bold text-foreground">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} size="md" />
          <p className="text-xs text-muted-foreground mt-1">{project.completedTasks} of {project.totalTasks} tasks</p>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            <span className="text-xs">{format(new Date(project.endDate), 'MMM d, yyyy')}</span>
          </div>
          {project.budget && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <DollarSign className="w-3.5 h-3.5" />
              <span className="text-xs">{project.currency} {(project.budget / 1000).toFixed(0)}K</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
