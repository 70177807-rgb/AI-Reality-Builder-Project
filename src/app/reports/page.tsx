import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import {
  getFantacVendor,
  getMaterialRates,
  getSocietyBylaws,
  getUserProjects,
} from '@/lib/db';
import { generateInteriorRoomPackages } from '@/lib/ai/services';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ProjectReportsClient } from '@/components/reports/ProjectReportsClient';

export const dynamic = 'force-dynamic';

export default async function ProjectReportsPage() {
  const user = await getCurrentUser();
  const userProjects = user ? getUserProjects(user.id) : [];
  const vendor = getFantacVendor();
  const bylaws = getSocietyBylaws();
  const rates = getMaterialRates();
  const roomPackages = generateInteriorRoomPackages();

  return (
    <StudioSidebarLayout
      user={user}
      title="PDF Project Report Generator"
      subtitle="Export Complete A4 PDF Dossier: Plot GPS + Map, Floor Plans, Grey BOQ, Fantac List, Cashflow & LDA Checklist"
    >
      <ProjectReportsClient
        userProjects={userProjects}
        vendor={vendor}
        bylaws={bylaws}
        rates={rates}
        roomPackages={roomPackages}
      />
    </StudioSidebarLayout>
  );
}
