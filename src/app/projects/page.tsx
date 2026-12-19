import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getDatabaseHealthSummary, getFantacVendor, getUserProjects } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { DashboardClient, type ProjectRow } from '@/components/dashboard/DashboardClient';

export const dynamic = 'force-dynamic';

export default async function SavedProjectsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }

  const projects = getUserProjects(user.id) as unknown as ProjectRow[];
  const vendor = getFantacVendor();
  const health = getDatabaseHealthSummary();

  return (
    <StudioSidebarLayout
      user={user}
      title="My Saved Projects"
      subtitle="Reopen, inspect in 3D, send to Lead Architect on WhatsApp, or delete your private projects"
    >
      <DashboardClient
        userName={user.full_name}
        initialProjects={projects}
        ratesCount={health.counts.rates}
        productsCount={health.counts.products}
        fantacWhatsapp={(vendor?.whatsapp_number as string | null) ?? null}
      />
    </StudioSidebarLayout>
  );
}
