import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getMaterialRates } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { CostCalculatorClient } from '@/components/dashboard/CostCalculatorClient';

export const dynamic = 'force-dynamic';

export default async function CostCalculatorPage() {
  const user = await getCurrentUser();
  const rates = getMaterialRates();

  return (
    <StudioSidebarLayout
      user={user}
      title="11-Category PKR Cost Calculator"
      subtitle="Live Lahore Material Rates • Cost/Sq.Ft. • Manual Overrides & Budget Warnings"
    >
      <CostCalculatorClient rates={rates} />
    </StudioSidebarLayout>
  );
}
