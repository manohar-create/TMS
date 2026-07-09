import { AppLayout } from '@/components/layout/app-layout';
import { TasksView } from '@/components/tasks/tasks-view';

export default function TasksPage() {
  return (
    <AppLayout>
      <TasksView />
    </AppLayout>
  );
}
