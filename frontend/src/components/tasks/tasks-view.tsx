'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/store/app-store';
import { TaskCard } from './task-card';
import { KanbanView } from './kanban-view';
import { CreateTaskModal } from './create-task-modal';
import { PriorityBadge } from '@/components/common/priority-badge';
import { StatusBadge } from '@/components/common/status-badge';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ProgressBar } from '@/components/common/progress-bar';
import {
  CheckSquare, Plus, Search, List, Columns, Calendar,
  Filter, Download, Upload, Mail, MessageSquare,
  ArrowUpDown, Eye, Edit, Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isAfter, parseISO } from 'date-fns';
import type { Task, TaskStatus, TaskPriority, ViewMode } from '@/types';
import Link from 'next/link';
import { useAppStore as useStore } from '@/store/app-store';
import { toast } from 'sonner';

interface TasksViewProps {
  projectId?: string;
  showHeader?: boolean;
}

const TAB_FILTERS: { label: string; filter: (t: Task) => boolean }[] = [
  { label: 'All Tasks', filter: () => true },
  { label: 'My Tasks', filter: (t) => true }, // Will be filtered by current user
  { label: 'In Progress', filter: (t) => t.status === 'in_progress' },
  { label: 'Overdue', filter: (t) => t.status !== 'completed' && t.status !== 'cancelled' && isAfter(new Date(), parseISO(t.dueDate)) },
  { label: 'Completed', filter: (t) => t.status === 'completed' },
  { label: 'Blocked', filter: (t) => t.status === 'blocked' },
];

export function TasksView({ projectId, showHeader = true }: TasksViewProps) {
  const { tasks, projects, taskViewMode, setTaskViewMode, currentUser, deleteTask } = useAppStore();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'all'>('all');
  const [filterProject, setFilterProject] = useState(projectId || 'all');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'status' | 'title'>('date');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  
  const canCreate = ['super_admin', 'manager', 'team_lead'].includes(currentUser.role);

  const filtered = useMemo(() => {
    let result = tasks;
    
    if (projectId) result = result.filter(t => t.projectId === projectId);
    
    const tabFilter = activeTab === 1 
      ? (t: Task) => t.assigneeId === currentUser.id
      : TAB_FILTERS[activeTab].filter;
    
    return result
      .filter(tabFilter)
      .filter(t => !search || 
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.taskId.toLowerCase().includes(search.toLowerCase()) ||
        t.assigneeName.toLowerCase().includes(search.toLowerCase())
      )
      .filter(t => filterPriority === 'all' || t.priority === filterPriority)
      .filter(t => filterProject === 'all' || t.projectId === filterProject)
      .filter(t => filterStatus === 'all' || t.status === filterStatus)
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const order = { critical: 0, high: 1, medium: 2, low: 3 };
          return order[a.priority] - order[b.priority];
        }
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'status') return a.status.localeCompare(b.status);
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [tasks, search, activeTab, filterPriority, filterProject, filterStatus, sortBy, projectId, currentUser.id]);

  const tabCounts = useMemo(() => TAB_FILTERS.map((tab, i) => {
    const base = projectId ? tasks.filter(t => t.projectId === projectId) : tasks;
    if (i === 1) return base.filter(t => t.assigneeId === currentUser.id).length;
    return base.filter(tab.filter).length;
  }), [tasks, projectId, currentUser.id]);

  const toggleSelectTask = (id: string) => {
    setSelectedTasks(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkDelete = () => {
    if (currentUser.role === 'super_admin') {
      selectedTasks.forEach(id => deleteTask(id));
      setSelectedTasks([]);
      toast.success(`${selectedTasks.length} tasks deleted`);
    }
  };

  return (
    <>
      <div className="space-y-5">
        {showHeader && (
          <PageHeader
            title="Tasks"
            description={`${tasks.length} total tasks`}
            icon={CheckSquare}
          >
            <Button variant="outline" size="sm" className="gap-2">
              <Upload className="w-4 h-4" />
              Import
            </Button>
            {canCreate && (
              <Button
                onClick={() => setCreateOpen(true)}
                className="gradient-primary border-0 text-white hover:opacity-90 gap-2"
              >
                <Plus className="w-4 h-4" />
                New Task
              </Button>
            )}
          </PageHeader>
        )}

        {/* Source tags */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 rounded-lg text-xs font-medium border border-blue-200 dark:border-blue-800">
            <Mail className="w-3 h-3" />
            Email Tasks: {tasks.filter(t => t.source === 'email').length}
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 rounded-lg text-xs font-medium border border-purple-200 dark:border-purple-800">
            <MessageSquare className="w-3 h-3" />
            Teams Tasks: {tasks.filter(t => t.source === 'teams').length}
          </div>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hidden border-b border-border pb-0">
          {TAB_FILTERS.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors border-b-2',
                activeTab === i
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
              <span className={cn(
                'px-1.5 py-0.5 rounded-full text-[10px]',
                activeTab === i ? 'bg-primary/10 text-primary' : 'bg-muted'
              )}>
                {tabCounts[i]}
              </span>
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          
          {!projectId && (
            <select
              value={filterProject}
              onChange={e => setFilterProject(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground min-w-32"
            >
              <option value="all">All Projects</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.code}</option>)}
            </select>
          )}

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as TaskStatus | 'all')}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="waiting">Waiting</option>
            <option value="blocked">Blocked</option>
            <option value="completed">Completed</option>
          </select>

          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value as TaskPriority | 'all')}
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
            onChange={e => setSortBy(e.target.value as 'date' | 'priority' | 'status' | 'title')}
            className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
          >
            <option value="date">Sort: Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="status">Sort: Status</option>
            <option value="title">Sort: Title</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center border border-border rounded-lg overflow-hidden">
            <Button
              variant={taskViewMode === 'list' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-none"
              onClick={() => setTaskViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
            <Button
              variant={taskViewMode === 'kanban' ? 'default' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-none"
              onClick={() => setTaskViewMode('kanban')}
            >
              <Columns className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedTasks.length > 0 && (
          <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg border border-primary/20">
            <span className="text-sm font-medium text-primary">{selectedTasks.length} selected</span>
            <Button variant="outline" size="sm" className="text-xs">Assign</Button>
            <Button variant="outline" size="sm" className="text-xs">Change Status</Button>
            {currentUser.role === 'super_admin' && (
              <Button variant="outline" size="sm" className="text-xs text-red-500" onClick={handleBulkDelete}>
                Delete
              </Button>
            )}
            <Button variant="ghost" size="sm" className="text-xs ml-auto" onClick={() => setSelectedTasks([])}>
              Clear Selection
            </Button>
          </div>
        )}

        {/* Task Content */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={CheckSquare}
            title="No tasks found"
            description={search ? `No tasks match "${search}"` : "Create your first task"}
            action={canCreate ? { label: 'Create Task', onClick: () => setCreateOpen(true) } : undefined}
          />
        ) : taskViewMode === 'kanban' ? (
          <KanbanView tasks={filtered} onCreateTask={(status) => setCreateOpen(true)} />
        ) : (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr className="border-b border-border">
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        onChange={e => setSelectedTasks(e.target.checked ? filtered.map(t => t.id) : [])}
                        checked={selectedTasks.length === filtered.length && filtered.length > 0}
                        className="rounded"
                      />
                    </th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Task ID</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Title</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Project</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Assignee</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Priority</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Status</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Due Date</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground">Progress</th>
                    <th className="p-3 text-left text-xs font-semibold text-muted-foreground w-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(task => {
                    const isOverdue = task.status !== 'completed' && task.status !== 'cancelled' && 
                      isAfter(new Date(), parseISO(task.dueDate));
                    return (
                      <tr
                        key={task.id}
                        className={cn(
                          'border-b border-border/50 hover:bg-muted/30 transition-colors',
                          isOverdue && 'bg-red-50/30 dark:bg-red-950/10'
                        )}
                      >
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedTasks.includes(task.id)}
                            onChange={() => toggleSelectTask(task.id)}
                            className="rounded"
                            onClick={e => e.stopPropagation()}
                          />
                        </td>
                        <td className="p-3">
                          <span className="font-mono text-xs text-muted-foreground">{task.taskId}</span>
                        </td>
                        <td className="p-3 max-w-[200px]">
                          <Link href={`/tasks/${task.id}`} className="hover:text-primary">
                            <p className="text-xs font-semibold text-foreground truncate">{task.title}</p>
                            {task.source !== 'manual' && (
                              <span className="text-[10px] text-muted-foreground capitalize">{task.source}</span>
                            )}
                          </Link>
                        </td>
                        <td className="p-3">
                          <p className="text-xs text-muted-foreground truncate max-w-[100px]">{task.projectName}</p>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5">
                            <Avatar className="w-5 h-5">
                              <AvatarFallback className="text-[8px] font-bold bg-primary/10 text-primary">
                                {task.assigneeName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-foreground">{task.assigneeName.split(' ')[0]}</span>
                          </div>
                        </td>
                        <td className="p-3">
                          <PriorityBadge priority={task.priority} />
                        </td>
                        <td className="p-3">
                          <StatusBadge status={task.status} />
                        </td>
                        <td className="p-3">
                          <span className={cn('text-xs font-medium', isOverdue ? 'text-red-500' : 'text-foreground')}>
                            {format(new Date(task.dueDate), 'MMM d, yyyy')}
                          </span>
                        </td>
                        <td className="p-3 w-24">
                          <ProgressBar value={task.completionPercent} size="sm" showLabel />
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <Link href={`/tasks/${task.id}`}>
                              <Button variant="ghost" size="icon" className="h-7 w-7">
                                <Eye className="w-3.5 h-3.5" />
                              </Button>
                            </Link>
                            {canCreate && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => { setEditTask(task); setCreateOpen(true); }}
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <CreateTaskModal
        open={createOpen}
        onClose={() => { setCreateOpen(false); setEditTask(null); }}
        editTask={editTask}
        defaultProjectId={projectId}
      />
    </>
  );
}
