import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getArchitectFirms, getUserProjects } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ArchitectureStudioClient } from '@/components/studio/ArchitectureStudioClient';

export const dynamic = 'force-dynamic';

export default async function ArchitectureStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const userProjects = user ? getUserProjects(user.id) : [];
  const architects = getArchitectFirms();

  return (
    <StudioSidebarLayout
      user={user}
      title="AI Architecture Studio"
      subtitle="3 Consistent 2D Floor-Plan Concepts • Front & Side Elevations • Direct Architect WhatsApp (03054507020)"
    >
      <ArchitectureStudioClient
        userProjects={userProjects}
        architects={architects}
        initialSelectedProjectId={params.projectId}
      />
    </StudioSidebarLayout>
  );
}
