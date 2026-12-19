import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import {
  getAllProducts,
  getArchitectFirms,
  getDb,
  getFantacVendor,
  getMaterialRates,
  toPlainRows,
} from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { AdminCmsClient } from '@/components/admin/AdminCmsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }

  const db = getDb();
  const adminCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number }
  ).c;

  const isAdmin = user.role === 'admin';
  const vendor = getFantacVendor();
  const architects = getArchitectFirms();
  const rates = getMaterialRates();
  const products = getAllProducts();

  const leads = isAdmin
    ? toPlainRows(db.prepare('SELECT * FROM visitor_leads ORDER BY created_at DESC LIMIT 50').all())
    : [];
  const allProjects = isAdmin
    ? toPlainRows(
        db
          .prepare(`
            SELECT p.*, u.full_name as owner_name, u.email as owner_email
            FROM projects p
            JOIN users u ON u.id = p.user_id
            ORDER BY p.updated_at DESC LIMIT 50
          `)
          .all()
      )
    : [];

  return (
    <StudioSidebarLayout
      user={user}
      title="Admin Rate & Contact CMS"
      subtitle="Live PKR Material Rates, Miss Sumbal WhatsApp, Lead Architect & Real-Time Lead Capture"
    >
      <AdminCmsClient
        isAdmin={isAdmin}
        canBootstrap={adminCount === 0}
        initialVendor={vendor}
        initialPrimaryArchitect={architects[0]}
        initialRates={rates}
        initialProducts={products}
        initialLeads={leads}
        initialAllProjects={allProjects}
      />
    </StudioSidebarLayout>
  );
}
