import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { ProfileClient } from '@/components/dashboard/ProfileClient';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }

  return (
    <StudioSidebarLayout
      user={user}
      title="User Profile"
      subtitle="Manage your verified contact details, Lahore plot preferences & language"
    >
      <ProfileClient user={user} />
    </StudioSidebarLayout>
  );
}
