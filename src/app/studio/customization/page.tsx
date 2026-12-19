import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getUserProjects } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { CustomizationStudioClient } from '@/components/studio/CustomizationStudioClient';

export const dynamic = 'force-dynamic';

export default async function CustomizationStudioPage() {
  const user = await getCurrentUser();
  const userProjects = user ? getUserProjects(user.id) : [];

  return (
    <StudioSidebarLayout
      user={user}
      title="AI Home Customization & Versioning Studio"
      subtitle="Natural Language Edits • Live 3D Preview & PKR Recalculation • Undo/Redo, Compare & SQL Version History"
    >
      <CustomizationStudioClient userProjects={userProjects} />
    </StudioSidebarLayout>
  );
}
