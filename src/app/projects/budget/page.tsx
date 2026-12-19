import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getMaterialRates } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { CostCalculatorClient } from '@/components/dashboard/CostCalculatorClient';

export const dynamic = 'force-dynamic';

export default async function BudgetPlannerPage() {
  const user = await getCurrentUser();
  const rates = getMaterialRates();

  return (
    <StudioSidebarLayout
      user={user}
      title="Step 3 — PKR Budget Planner"
      subtitle="Economy, Standard, Premium, Luxury & Custom PKR Allocations Driven by Lahore DB Rates"
    >
      <CostCalculatorClient rates={rates} />
    </StudioSidebarLayout>
  );
}
