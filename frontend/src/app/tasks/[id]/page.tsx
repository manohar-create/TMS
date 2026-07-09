'use client';

import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { useAppStore } from '@/store/app-store';
import { TaskDetailView } from '@/components/tasks/task-detail-view';
import { EmptyState } from '@/components/common/empty-state';
import { CheckSquare } from 'lucide-react';

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { tasks } = useAppStore();
  const task = tasks.find(t => t.id === id);

  return (
    <AppLayout>
      {task ? (
        <TaskDetailView task={task} />
      ) : (
        <EmptyState icon={CheckSquare} title="Task not found" description="The task you're looking for doesn't exist." />
      )}
    </AppLayout>
  );
}
