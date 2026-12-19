import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { Viewer3DClient } from '@/components/three/Viewer3DClient';

export default async function HomeViewer3DPage() {
  const user = await getCurrentUser();
  return (
    <StudioSidebarLayout
      user={user}
      title="Interactive 3D Home Viewer"
      subtitle="Dimension-Aware React Three Fiber Geometry • Grey Structure vs. Furnished • Day vs. Night"
    >
      <Viewer3DClient />
    </StudioSidebarLayout>
  );
}
