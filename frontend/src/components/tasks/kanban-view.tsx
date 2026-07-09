'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { TaskCard } from './task-card';
import { Task, TaskStatus } from '@/types';
import { cn } from '@/lib/utils';
import { Plus, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface KanbanViewProps {
  tasks: Task[];
  onCreateTask?: (status?: TaskStatus) => void;
}

const COLUMNS: { status: TaskStatus; label: string; color: string; bg: string }[] = [
  { status: 'new', label: 'New', color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-slate-800/50' },
  { status: 'open', label: 'Open', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { status: 'in_progress', label: 'In Progress', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/30' },
  { status: 'waiting', label: 'Waiting', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-950/30' },
  { status: 'blocked', label: 'Blocked', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/30' },
  { status: 'completed', label: 'Completed', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
  { status: 'closed', label: 'Closed', color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-50 dark:bg-gray-800/50' },
];

export function KanbanView({ tasks, onCreateTask }: KanbanViewProps) {
  const { moveTask } = useAppStore();
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const getColumnTasks = (status: TaskStatus) => tasks.filter(t => t.status === status);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(status);
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (draggedTaskId) {
      moveTask(draggedTaskId, status);
      toast.success(`Task moved to ${status.replace('_', ' ')}`);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 kanban-board">
      {COLUMNS.map(column => {
        const columnTasks = getColumnTasks(column.status);
        return (
          <div
            key={column.status}
            className={cn(
              'flex-shrink-0 w-72 rounded-xl border-2 transition-all',
              dragOverColumn === column.status 
                ? 'border-primary border-dashed bg-primary/5' 
                : 'border-transparent'
            )}
            onDragOver={e => handleDragOver(e, column.status)}
            onDrop={e => handleDrop(e, column.status)}
            onDragLeave={() => setDragOverColumn(null)}
          >
            {/* Column Header */}
            <div className={cn('flex items-center justify-between p-3 rounded-lg mb-3', column.bg)}>
              <div className="flex items-center gap-2">
                <span className={cn('text-sm font-semibold', column.color)}>{column.label}</span>
                <span className={cn(
                  'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                  column.bg, column.color
                )}>
                  {columnTasks.length}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => onCreateTask?.(column.status)}
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </div>

            {/* Tasks */}
            <div className={cn(
              'space-y-3 min-h-[200px] p-1 rounded-lg transition-colors kanban-column',
              dragOverColumn === column.status && 'bg-primary/5'
            )}>
              {columnTasks.map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={e => handleDragStart(e, task.id)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    'transition-opacity',
                    draggedTaskId === task.id && 'opacity-50'
                  )}
                >
                  <TaskCard task={task} compact draggable />
                </div>
              ))}
              {columnTasks.length === 0 && (
                <div className="flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-border">
                  <p className="text-xs text-muted-foreground">Drop tasks here</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
