import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getFantacVendor, getUserProjects } from '@/lib/db';
import { generateInteriorRoomPackages } from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { InteriorStudioClient } from '@/components/studio/InteriorStudioClient';

export const dynamic = 'force-dynamic';

export default async function InteriorStudioPage() {
  const user = await getCurrentUser();
  const userProjects = user ? getUserProjects(user.id) : [];
  const vendor = getFantacVendor();
  const roomPackages = generateInteriorRoomPackages();

  return (
    <StudioSidebarLayout
      user={user}
      title="AI Interior Design Studio & Fantac Room Curation"
      subtitle="Room-by-Room Palettes • Cheaper Verified Fantac Alternatives • Persistent SQL Shopping List"
    >
      <InteriorStudioClient
        userProjects={userProjects}
        vendor={vendor}
        roomPackages={roomPackages}
      />
    </StudioSidebarLayout>
  );
}
