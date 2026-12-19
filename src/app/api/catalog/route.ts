import { NextResponse } from 'next/server';
import {
  getAllProducts,
  getArchitectFirms,
  getDatabaseHealthSummary,
  getFantacVendor,
  getMaterialRates,
  getSocietyBylaws,
} from '@/lib/db';
import { calculateLiveBudgetFromDbRates } from '@/lib/ai/services';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search') || undefined;
  const maxPrice = searchParams.get('maxPrice')
    ? Number(searchParams.get('maxPrice'))
    : undefined;
  const plotSize = searchParams.get('plotSize') || '10 Marla';
  const tier =
    (searchParams.get('tier') as 'Economy' | 'Standard' | 'Premium' | 'Luxury') ||
    'Premium';

  const vendor = getFantacVendor();
  const products = getAllProducts({ category, search, maxPrice });
  const architects = getArchitectFirms();
  const materialRates = getMaterialRates();
  const bylaws = getSocietyBylaws();
  const liveBudget = calculateLiveBudgetFromDbRates(plotSize, tier);
  const dbHealth = getDatabaseHealthSummary();

  return NextResponse.json({
    vendor,
    products,
    architects,
    materialRates,
    bylaws,
    liveBudget,
    dbHealth,
  });
}
