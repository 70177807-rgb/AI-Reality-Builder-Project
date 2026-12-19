import React from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { LandingClient } from '@/components/landing/LandingClient';
import { getCurrentUser } from '@/lib/auth';
import {
  getAllProducts,
  getArchitectFirms,
  getDatabaseHealthSummary,
  getFantacVendor,
  getMaterialRates,
  getSocietyBylaws,
} from '@/lib/db';
import { AI_SERVICE_REGISTRY, calculateLiveBudgetFromDbRates } from '@/lib/ai/services';
import type { FantacProductRecord } from '@/components/marketplace/FantacProductCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = await getCurrentUser();
  const vendor = getFantacVendor();
  const products = getAllProducts() as unknown as FantacProductRecord[];
  const architects = getArchitectFirms();
  const rates = getMaterialRates();
  const bylaws = getSocietyBylaws();
  const initialBudget = calculateLiveBudgetFromDbRates('10 Marla', 'Premium');
  const dbHealth = getDatabaseHealthSummary();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} />
      <LandingClient
        initialVendor={vendor}
        initialProducts={products}
        initialArchitects={architects}
        initialRates={rates}
        initialBylaws={bylaws}
        initialBudget={initialBudget}
        aiServices={AI_SERVICE_REGISTRY}
      />
      <Footer
        dbEngine={dbHealth.engine}
        productCount={dbHealth.counts.products}
      />
    </div>
  );
}
