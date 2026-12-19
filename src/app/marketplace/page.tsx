import React from 'react';
import { getCurrentUser } from '@/lib/auth';
import { getAllProducts, getFantacVendor } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';
import { MarketplaceClient } from '@/components/marketplace/MarketplaceClient';
import type { FantacProductRecord } from '@/components/marketplace/FantacProductCard';

export const dynamic = 'force-dynamic';

export default async function MarketplacePage() {
  const user = await getCurrentUser();
  const vendor = getFantacVendor();
  const products = getAllProducts() as unknown as FantacProductRecord[];

  return (
    <StudioSidebarLayout
      user={user}
      title="Fantac Furniture & Wall Treatments Marketplace"
      subtitle={`${products.length} Verified PKR Items • Bedian Road, Near Phase 6, DHA, Lahore Cantt.`}
    >
      <MarketplaceClient vendor={vendor} products={products} />
    </StudioSidebarLayout>
  );
}
