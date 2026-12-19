import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getMaterialRates, getUserProjects } from '@/lib/db';
import {
  calculateGreyStructureAndCashflow,
  calculateLiveBudgetFromDbRates,
} from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { GreyStructureStudioClient } from '@/components/studio/GreyStructureStudioClient';

export const dynamic = 'force-dynamic';

export default async function GreyStructureStudioPage() {
  const user = await getCurrentUser();
  const userProjects = user ? getUserProjects(user.id) : [];
  const rates = getMaterialRates();
  const baseAlloc = calculateLiveBudgetFromDbRates('10 Marla', 'Premium');
  const initialReport = calculateGreyStructureAndCashflow({
    coveredSqft: 3400,
    plotWidthFt: 35,
    plotLengthFt: 65,
    includeBasement: false,
    finishingAndInteriorPkr: baseAlloc.finishingPkr + baseAlloc.interiorDesignPkr,
    fantacFurnitureTotalPkr: baseAlloc.furniturePkr,
  });

  return (
    <StudioSidebarLayout
      user={user}
      title="Grey Structure, Solar & Cashflow Studio"
      subtitle="RCC Column Grid • Live Lahore BOQ (Cement, Grade-60 Steel, Awal Bricks) • Solar kW & 10-Month Cashflow"
    >
      <GreyStructureStudioClient
        userProjects={userProjects}
        rates={rates}
        initialReport={initialReport}
      />
    </StudioSidebarLayout>
  );
}
