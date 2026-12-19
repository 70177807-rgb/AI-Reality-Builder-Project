import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { calculateLiveBudgetFromDbRates } from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ProjectWizardClient } from '@/components/wizard/ProjectWizardClient';

export const dynamic = 'force-dynamic';

export default async function LandInformationPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');
  const initialBudget = calculateLiveBudgetFromDbRates('10 Marla', 'Premium');

  return (
    <StudioSidebarLayout
      user={user}
      title="Step 1 — Land & Plot Information (Live Map)"
      subtitle="GPS Auto-Detect, Lahore Societies, Map/Satellite/Hybrid Toggle, Plot Boundaries & Partner Distances"
    >
      <ProjectWizardClient initialStep={1} initialBudget={initialBudget} />
    </StudioSidebarLayout>
  );
}
