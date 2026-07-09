'use client';

import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { api } from '@/lib/api';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { UserAvatar } from '@/components/shared/user-avatar';
import { formatDate, cn, isOverdue } from '@/lib/utils';
import type { Task, TaskStatus } from '@/lib/types';

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'NEW', label: 'New' },
  { key: 'OPEN', label: 'Open' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'WAITING', label: 'Waiting' },
  { key: 'BLOCKED', label: 'Blocked' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CLOSED', label: 'Closed' },
];

export function KanbanBoard({ tasks }: { tasks: Task[] }) {
  const queryClient = useQueryClient();

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: TaskStatus }) =>
      api.patch(`/tasks/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const grouped = COLUMNS.map((col) => ({ ...col, tasks: tasks.filter((t) => t.status === col.key) }));

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as TaskStatus;
    if (newStatus === result.source.droppableId) return;
    updateStatus.mutate({ id: result.draggableId, status: newStatus });
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin">
        {grouped.map((col) => (
          <Droppable droppableId={col.key} key={col.key}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={cn(
                  'flex w-72 shrink-0 flex-col gap-2 rounded-xl border border-border bg-muted/40 p-2.5',
                  snapshot.isDraggingOver && 'ring-2 ring-primary/40',
                )}
              >
                <div className="flex items-center justify-between px-1 pb-1">
                  <p className="text-sm font-semibold">{col.label}</p>
                  <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground">
                    {col.tasks.length}
                  </span>
                </div>
                <div className="flex min-h-[40px] flex-col gap-2">
                  {col.tasks.map((task, index) => (
                    <Draggable draggableId={task.id} index={index} key={task.id}>
                      {(dragProvided, dragSnapshot) => (
                        <Link
                          href={`/tasks/${task.id}`}
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          className={cn(
                            'block rounded-lg border border-border bg-card p-3 shadow-card transition-shadow hover:shadow-elevated',
                            dragSnapshot.isDragging && 'ring-2 ring-primary',
                          )}
                        >
                          <p className="text-[11px] font-mono text-muted-foreground">{task.taskNumber}</p>
                          <p className="mt-1 text-sm font-medium leading-snug">{task.title}</p>
                          <div className="mt-2 flex items-center justify-between">
                            <PriorityBadge priority={task.priority} />
                            <UserAvatar name={task.assignee?.name} imageUrl={task.assignee?.profilePictureUrl} className="h-6 w-6" />
                          </div>
                          {task.dueDate && (
                            <p className={cn('mt-1.5 text-[11px]', isOverdue(task.dueDate, task.status) ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
                              Due {formatDate(task.dueDate)}
                            </p>
                          )}
                        </Link>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
}
