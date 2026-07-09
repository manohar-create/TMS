'use client';

import { useState } from 'react';
import { Project } from '@/types';
import { useAppStore } from '@/store/app-store';
import { PageHeader } from '@/components/common/page-header';
import { StatusBadge } from '@/components/common/status-badge';
import { PriorityBadge } from '@/components/common/priority-badge';
import { ProgressBar } from '@/components/common/progress-bar';
import { TasksView } from '@/components/tasks/tasks-view';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  FolderKanban, Calendar, DollarSign, Users, Building2, 
  ArrowLeft, Edit, MapPin, Tag, Plus, CheckSquare, BarChart3,
  ChevronRight, Layers
} from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CreateProjectModal } from './create-project-modal';
import { CreateEntityModal } from '@/components/entities/create-entity-modal';

interface ProjectDetailViewProps {
  project: Project;
}

export function ProjectDetailView({ project }: ProjectDetailViewProps) {
  const { tasks, entities, users, currentUser } = useAppStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'entities' | 'team'>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [createEntityOpen, setCreateEntityOpen] = useState(false);
  
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  const projectEntities = entities.filter(e => e.projectId === project.id);
  const projectMembers = users.filter(u => project.employeeIds?.includes(u.id));
  const canEdit = ['super_admin', 'manager'].includes(currentUser.role);

  const taskStats = {
    total: projectTasks.length,
    completed: projectTasks.filter(t => t.status === 'completed').length,
    inProgress: projectTasks.filter(t => t.status === 'in_progress').length,
    overdue: projectTasks.filter(t => t.status !== 'completed' && t.status !== 'cancelled' && new Date() > new Date(t.dueDate)).length,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/projects" className="hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />Projects
        </Link>
        <ChevronRight className="w-3 h-3" />
        <span className="text-foreground font-medium">{project.name}</span>
      </div>

      {/* Project Header */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
              style={{ background: project.color }}>
              {project.code.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="text-xl font-bold text-foreground">{project.name}</h1>
                <StatusBadge status={project.status} type="project" />
                <PriorityBadge priority={project.priority} />
              </div>
              <p className="text-sm text-muted-foreground">{project.code} · {project.customerName}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                <MapPin className="w-3 h-3" />
                <span>{project.city ? `${project.city}, ` : ''}{project.country}</span>
              </div>
            </div>
          </div>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} className="gap-2 flex-shrink-0">
              <Edit className="w-4 h-4" />Edit Project
            </Button>
          )}
        </div>

        {/* Progress */}
        <div className="mt-5 pt-5 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-foreground">Overall Progress</span>
            <span className="text-base font-bold text-primary">{project.progress}%</span>
          </div>
          <ProgressBar value={project.progress} size="lg" />
          <p className="text-xs text-muted-foreground mt-1.5">{project.completedTasks} of {project.totalTasks} tasks completed</p>
        </div>

        {/* Meta Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5 pt-5 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />Start Date</p>
            <p className="text-sm font-semibold text-foreground mt-1">{format(new Date(project.startDate), 'MMM d, yyyy')}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />End Date</p>
            <p className="text-sm font-semibold text-foreground mt-1">{format(new Date(project.endDate), 'MMM d, yyyy')}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" />Project Manager</p>
            <p className="text-sm font-semibold text-foreground mt-1">{project.manager}</p>
          </div>
          {project.budget && (
            <div>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><DollarSign className="w-3 h-3" />Budget</p>
              <p className="text-sm font-semibold text-foreground mt-1">{project.currency} {project.budget.toLocaleString()}</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: taskStats.total, color: 'text-indigo-600', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
          { label: 'Completed', value: taskStats.completed, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'In Progress', value: taskStats.inProgress, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
          { label: 'Overdue', value: taskStats.overdue, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/30' },
        ].map(stat => (
          <div key={stat.label} className={cn('rounded-xl p-4 border border-border text-center', stat.bg)}>
            <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-1 overflow-x-auto scrollbar-hidden">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'tasks', label: `Tasks (${projectTasks.length})`, icon: CheckSquare },
            { id: 'entities', label: `Entities (${projectEntities.length})`, icon: Building2 },
            { id: 'team', label: `Team (${projectMembers.length})`, icon: Users },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors',
                activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {project.description && (
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-sm font-bold text-foreground mb-3">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{project.description}</p>
            </div>
          )}
          
          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-3">Modules Included</h3>
            <div className="flex flex-wrap gap-2">
              {project.modulesIncluded?.map(m => (
                <Badge key={m} variant="secondary" className="text-xs">{m}</Badge>
              ))}
              {(!project.modulesIncluded || project.modulesIncluded.length === 0) && (
                <p className="text-xs text-muted-foreground">No modules specified</p>
              )}
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-5">
            <h3 className="text-sm font-bold text-foreground mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {project.tags?.map(tag => (
                <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-muted rounded-lg text-xs text-muted-foreground">
                  <Tag className="w-3 h-3" />{tag}
                </span>
              ))}
            </div>
          </div>

          {project.notes && (
            <div className="bg-card rounded-xl border border-border p-5">
              <h3 className="text-sm font-bold text-foreground mb-3">Notes</h3>
              <p className="text-sm text-muted-foreground">{project.notes}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'tasks' && (
        <TasksView projectId={project.id} showHeader={false} />
      )}

      {activeTab === 'entities' && (
        <div className="space-y-4">
          {canEdit && (
            <Button onClick={() => setCreateEntityOpen(true)} className="gradient-primary border-0 text-white hover:opacity-90 gap-2">
              <Plus className="w-4 h-4" />Add Entity
            </Button>
          )}
          {projectEntities.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-semibold text-foreground">No entities yet</p>
              <p className="text-xs text-muted-foreground mt-1">Add entities to organize your project by location or business unit</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projectEntities.map(entity => (
                <div key={entity.id} className="bg-card rounded-xl border border-border p-5 card-hover">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-sm">
                      {entity.code.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{entity.name}</p>
                      <p className="text-xs text-muted-foreground">{entity.code}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <p>🌍 {entity.country} · {entity.timezone}</p>
                    <p>💱 {entity.currency} · {entity.language}</p>
                    <p>👤 {entity.owner}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border">
                    <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold',
                      entity.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-muted text-muted-foreground'
                    )}>
                      {entity.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'team' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {projectMembers.map(member => (
            <div key={member.id} className="bg-card rounded-xl border border-border p-4 text-center card-hover">
              <Avatar className="w-12 h-12 mx-auto mb-3">
                <AvatarFallback className="gradient-primary text-white font-bold text-sm">
                  {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <p className="text-sm font-bold text-foreground">{member.name}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{member.designation}</p>
              <p className="text-xs text-muted-foreground">{member.department}</p>
              <div className="mt-3">
                <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold',
                  member.role === 'super_admin' ? 'bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400' :
                  member.role === 'manager' ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-400' :
                  member.role === 'team_lead' ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400' :
                  'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
                )}>
                  {member.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
          {projectMembers.length === 0 && (
            <div className="col-span-full text-center py-12 bg-card rounded-xl border border-border">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-semibold text-foreground">No team members assigned</p>
            </div>
          )}
        </div>
      )}

      <CreateProjectModal open={editOpen} onClose={() => setEditOpen(false)} editProject={project} />
      <CreateEntityModal open={createEntityOpen} onClose={() => setCreateEntityOpen(false)} projectId={project.id} />
    </div>
  );
}
