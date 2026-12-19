import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { calculateLiveBudgetFromDbRates } from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ProjectWizardClient } from '@/components/wizard/ProjectWizardClient';

export const dynamic = 'force-dynamic';

export default async function HomeRequirementsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/auth/login');
  const initialBudget = calculateLiveBudgetFromDbRates('10 Marla', 'Premium');

  return (
    <StudioSidebarLayout
      user={user}
      title="Step 2 — Home Requirements & Voice AI"
      subtitle="Configure Bedrooms, Formal & Family Zones, Basement, Lawn & Roman Urdu Requirements"
    >
      <ProjectWizardClient initialStep={2} initialBudget={initialBudget} />
    </StudioSidebarLayout>
  );
}
