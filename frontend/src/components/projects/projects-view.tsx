'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/store/app-store';
import { ProjectCard } from './project-card';
import { CreateProjectModal } from './create-project-modal';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FolderKanban, Plus, Search, Grid3X3, List, Filter, SortAsc } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Project, ProjectStatus, ProjectPriority } from '@/types';

export function ProjectsView() {
  const { projects, projectViewMode, setProjectViewMode, currentUser } = useAppStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<ProjectStatus | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<ProjectPriority | 'all'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'progress'>('date');
  
  const canCreate = ['super_admin', 'manager'].includes(currentUser.role);
  
  const filtered = useMemo(() => {
    return projects
      .filter(p => {
        const matchSearch = !search || 
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.code.toLowerCase().includes(search.toLowerCase()) ||
          p.customerName.toLowerCase().includes(search.toLowerCase()) ||
          p.country.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus === 'all' || p.status === filterStatus;
        const matchPriority = filterPriority === 'all' || p.priority === filterPriority;
        return matchSearch && matchStatus && matchPriority;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'progress') return b.progress - a.progress;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [projects, search, filterStatus, filterPriority, sortBy]);

  const statusCounts = {
    all: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    delayed: projects.filter(p => p.status === 'delayed').length,
    completed: projects.filter(p => p.status === 'completed').length,
    on_hold: projects.filter(p => p.status === 'on_hold').length,
  };

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title="Projects"
          description={`${projects.length} total projects`}
          icon={FolderKanban}
        >
          {canCreate && (
            <Button
              onClick={() => setCreateOpen(true)}
              className="gradient-primary border-0 text-white hover:opacity-90 gap-2"
            >
              <Plus className="w-4 h-4" />
              New Project
            </Button>
          )}
        </PageHeader>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hidden">
          {Object.entries(statusCounts).map(([status, count]) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status as ProjectStatus | 'all')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors',
                filterStatus === status
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              )}
            >
              <span className="capitalize">{status.replace('_', ' ')}</span>
              <span className={cn(
                'px-1.5 py-0.5 rounded-full text-[10px]',
                filterStatus === status ? 'bg-white/20' : 'bg-background'
              )}>{count}</span>
            </button>
          ))}
        </div>

        {/* Filters & Search */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value as ProjectPriority | 'all')}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'name' | 'date' | 'progress')}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
          >
            <option value="date">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="progress">Sort by Progress</option>
          </select>

          <div className="flex items-center border border-border rounded-lg overflow-hidden">
            <Button
              variant={projectViewMode === 'grid' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-none"
              onClick={() => setProjectViewMode('grid')}
            >
              <Grid3X3 className="w-4 h-4" />
            </Button>
            <Button
              variant={projectViewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-none"
              onClick={() => setProjectViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Projects Grid/List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects found"
            description={search ? `No projects match "${search}"` : "Create your first project to get started"}
            action={canCreate ? { label: 'Create Project', onClick: () => setCreateOpen(true) } : undefined}
          />
        ) : projectViewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={canCreate ? (p) => { setEditProject(p); setCreateOpen(true); } : undefined}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                viewMode="list"
                onEdit={canCreate ? (p) => { setEditProject(p); setCreateOpen(true); } : undefined}
              />
            ))}
          </div>
        )}
      </div>

      <CreateProjectModal
        open={createOpen}
        onClose={() => { setCreateOpen(false); setEditProject(null); }}
        editProject={editProject}
      />
    </>
  );
}
