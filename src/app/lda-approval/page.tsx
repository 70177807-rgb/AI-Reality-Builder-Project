import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getSocietyBylaws } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { LdaApprovalClient } from '@/components/dashboard/LdaApprovalClient';

export const dynamic = 'force-dynamic';

export default async function LdaApprovalPage() {
  const user = await getCurrentUser();
  const bylaws = getSocietyBylaws();

  return (
    <StudioSidebarLayout
      user={user}
      title="LDA & Society Bylaws Assistant"
      subtitle="Official Lahore Development Authority Preparation • DHA Lahore & Bahria Town Setbacks"
    >
      <LdaApprovalClient bylaws={bylaws} />
    </StudioSidebarLayout>
  );
}
