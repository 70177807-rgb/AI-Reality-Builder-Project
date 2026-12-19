import React from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { calculateLiveBudgetFromDbRates } from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ProjectWizardClient } from '@/components/wizard/ProjectWizardClient';

export const dynamic = 'force-dynamic';

export default async function CreateNewProjectPage() {
  const user = await getCurrentUser();
  const initialBudget = calculateLiveBudgetFromDbRates('10 Marla', 'Premium');

  if (!user) {
    return (
      <StudioSidebarLayout
        user={null}
        title="Guided 3-Step Home Design Wizard"
        subtitle="Roman Urdu & Voice AI • Live Lahore GPS Map • PKR Budget Allocation"
      >
        <div className="max-w-2xl mx-auto rounded-3xl border border-charcoal/15 bg-white p-8 text-center shadow-luxury">
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Sign In to Launch the Guided 3-Step Wizard
          </h2>
          <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
            Every plot pin, uploaded survey plan, 2D floor plan, and PKR budget is persisted privately in our relational database under your client account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/auth/register" className="btn-luxury-primary">
              Create Free Account
            </Link>
            <Link href="/auth/login" className="btn-luxury-outline">
              Sign In
            </Link>
          </div>
        </div>
      </StudioSidebarLayout>
    );
  }

  return (
    <StudioSidebarLayout
      user={user}
      title="Guided 3-Step Home Project Wizard"
      subtitle="Speak or Type in English / Roman Urdu • Pin Live Lahore Plot • Allocate PKR Budget"
    >
      <ProjectWizardClient initialStep={1} initialBudget={initialBudget} />
    </StudioSidebarLayout>
  );
}
