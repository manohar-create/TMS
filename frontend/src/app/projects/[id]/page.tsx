'use client';

import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/app-layout';
import { useAppStore } from '@/store/app-store';
import { ProjectDetailView } from '@/components/projects/project-detail-view';
import { EmptyState } from '@/components/common/empty-state';
import { FolderKanban } from 'lucide-react';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { projects } = useAppStore();
  const project = projects.find(p => p.id === id);

  return (
    <AppLayout>
      {project ? (
        <ProjectDetailView project={project} />
      ) : (
        <EmptyState icon={FolderKanban} title="Project not found" description="The project you're looking for doesn't exist." />
      )}
    </AppLayout>
  );
}
