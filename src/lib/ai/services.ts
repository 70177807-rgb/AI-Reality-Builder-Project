import { z } from 'zod';
import { getAllProducts, getMaterialRates, getSocietyBylaws } from '@/lib/db';
import { VERIFIED_PAKISTANI_SOCIETIES } from '@/lib/geospatial/lahore-places';
import {
  applyNaturalLanguageCustomization,
  BudgetAllocationSchema,
  computeBudgetFromRatesList,
  computeGreyStructureAndCashflowFromRates,
  CustomizationSnapshotSchema,
  evaluateBylawComplianceFromList,
  FloorPlanConceptSchema,
  generateThreeArchitecturalConcepts,
  type CustomizationSnapshot,
  type ValidatedBudgetAllocation,
  type ValidatedFloorPlanConcept,
} from '@/lib/ai/pure-engines';

export {
  applyNaturalLanguageCustomization,
  BudgetAllocationSchema,
  computeBudgetFromRatesList,
  computeGreyStructureAndCashflowFromRates,
  CustomizationSnapshotSchema,
  evaluateBylawComplianceFromList,
  FloorPlanConceptSchema,
  generateThreeArchitecturalConcepts,
  type CustomizationSnapshot,
  type ValidatedBudgetAllocation,
  type ValidatedFloorPlanConcept,
};

export const AI_SERVICE_REGISTRY = [
  {
    id: 'architecture-ai',
    name: 'Architecture AI',
    responsibility: '8 architectural styles (Modern to Spanish/Traditional Pakistani), 3 alternative design concepts & spatial zoning',
    phaseTarget: 'Operational',
  },
  {
    id: 'floor-plan-ai',
    name: 'Floor Plan AI',
    responsibility: 'Consistent 2D Ground/First/Basement SVG room geometry, doors, windows, stairs & OTS ventilation shafts',
    phaseTarget: 'Operational',
  },
  {
    id: 'grey-structure-estimator-ai',
    name: 'Grey Structure Estimator',
    responsibility: 'RCC column grid, OPC cement, Grade-60 sarya, Awal bricks, sand/crush BOQ, solar kW & 10-month cashflow',
    phaseTarget: 'Operational',
  },
  {
    id: 'interior-design-ai',
    name: 'Interior Design AI',
    responsibility: 'Room-by-room lighting, ceiling coves, Berger/Dulux wall palettes & Fantac Furniture pairing',
    phaseTarget: 'Operational',
  },
  {
    id: 'exterior-design-ai',
    name: 'Exterior Design AI',
    responsibility: 'Front & side architectural elevation drawings, louver/travertine facade callouts & height compliance',
    phaseTarget: 'Operational',
  },
  {
    id: 'furniture-finder-ai',
    name: 'Furniture Finder AI',
    responsibility: '68 verified Fantac Furniture PKR SKU matching, cheaper verified alternatives & 70/25/5 milestone breakdown',
    phaseTarget: 'Operational',
  },
  {
    id: 'budget-ai',
    name: 'Budget AI',
    responsibility: 'Live PKR cost engine driven by Lahore SQL material_rates with ±10% uncertainty ranges & cost-saving swaps',
    phaseTarget: 'Operational',
  },
  {
    id: 'customization-ai',
    name: 'Customization AI',
    responsibility: 'English & Roman Urdu natural-language design edits, live PKR delta recalculation & version history',
    phaseTarget: 'Operational',
  },
  {
    id: 'approval-assistant-ai',
    name: 'Approval Assistant AI',
    responsibility: 'LDA, DHA Lahore & Bahria Town setback/coverage verification & official document checklist preparation',
    phaseTarget: 'Operational',
  },
] as const;

export function calculateLiveBudgetFromDbRates(
  plotSizeLabel: string,
  tier: 'Economy' | 'Standard' | 'Premium' | 'Luxury' = 'Premium',
  customCoveredSqft?: number
): ValidatedBudgetAllocation {
  return computeBudgetFromRatesList(
    getMaterialRates(),
    plotSizeLabel,
    tier,
    customCoveredSqft
  );
}

export function calculateGreyStructureAndCashflow(params: {
  coveredSqft: number;
  plotWidthFt: number;
  plotLengthFt: number;
  includeBasement?: boolean;
  finishingAndInteriorPkr: number;
  fantacFurnitureTotalPkr: number;
}) {
  return computeGreyStructureAndCashflowFromRates(getMaterialRates(), params);
}

export function evaluateBylawCompliance(params: {
  authorityCode: string;
  plotWidthFt: number;
  plotLengthFt: number;
  groundCoveredSqft: number;
}) {
  return evaluateBylawComplianceFromList(getSocietyBylaws(), params);
}

export const ParsedWizardRequirementsSchema = z.object({
  plotSizeLabel: z.enum(['3 Marla', '5 Marla', '7 Marla', '10 Marla', '1 Kanal', 'Custom']),
  widthFt: z.number().positive(),
  lengthFt: z.number().positive(),
  societyArea: z.string(),
  city: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  orientation: z.enum(['North', 'South', 'East', 'West', 'North-East', 'South-West']),
  isCornerPlot: z.boolean(),
  bedrooms: z.number().int().min(1).max(12),
  bathrooms: z.number().int().min(1).max(14),
  kitchens: z.number().int().min(1).max(4),
  drawingRoom: z.boolean(),
  diningRoom: z.boolean(),
  tvLounge: z.boolean(),
  garageCars: z.number().int().min(0).max(6),
  storeRoom: z.boolean(),
  servantRoom: z.boolean(),
  laundry: z.boolean(),
  terrace: z.boolean(),
  balcony: z.boolean(),
  lawn: z.boolean(),
  homeOffice: z.boolean(),
  basement: z.boolean(),
  architecturalStyle: z.enum([
    'Modern',
    'Contemporary',
    'Minimalist',
    'Traditional Pakistani',
    'Mediterranean',
    'Spanish',
    'Luxury',
    'Custom',
  ]),
  budgetTier: z.enum(['Economy', 'Standard', 'Premium', 'Luxury', 'Custom']),
  parsedBudgetPkr: z.number().nullable(),
  summaryExplanation: z.string(),
});

export type ParsedWizardRequirements = z.infer<typeof ParsedWizardRequirementsSchema>;

export function parseNaturalLanguageRequirements(rawText: string): ParsedWizardRequirements {
  const text = rawText.toLowerCase();

  let plotSizeLabel: ParsedWizardRequirements['plotSizeLabel'] = '10 Marla';
  let widthFt = 35;
  let lengthFt = 65;

  const dimMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:x|by|\*)\s*(\d+(?:\.\d+)?)/);
  if (/\b1\s*kanal\b|\baik\s*kanal\b|\bek\s*kanal\b|\b20\s*marla\b/.test(text)) {
    plotSizeLabel = '1 Kanal';
    widthFt = 50;
    lengthFt = 90;
  } else if (/\b3\s*marla\b|\bteen\s*marla\b/.test(text)) {
    plotSizeLabel = '3 Marla';
    widthFt = 22.5;
    lengthFt = 30;
  } else if (/\b5\s*marla\b|\bpanch\s*marla\b|\bpaanch\s*marla\b/.test(text)) {
    plotSizeLabel = '5 Marla';
    widthFt = 25;
    lengthFt = 45;
  } else if (/\b7\s*marla\b|\bsaat\s*marla\b/.test(text)) {
    plotSizeLabel = '7 Marla';
    widthFt = 30;
    lengthFt = 52.5;
  } else if (/\b10\s*marla\b|\bdas\s*marla\b/.test(text)) {
    plotSizeLabel = '10 Marla';
    widthFt = 35;
    lengthFt = 65;
  } else if (dimMatch) {
    plotSizeLabel = 'Custom';
    widthFt = Number(dimMatch[1]);
    lengthFt = Number(dimMatch[2]);
  }

  let matchedSoc = VERIFIED_PAKISTANI_SOCIETIES[0];
  for (const soc of VERIFIED_PAKISTANI_SOCIETIES) {
    const shortKey = soc.name.toLowerCase().replace(', lahore', '');
    if (text.includes(shortKey)) {
      matchedSoc = soc;
      break;
    }
  }
  if (text.includes('bahria')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-bahria-town') || matchedSoc;
  } else if (text.includes('gulberg')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-gulberg-3') || matchedSoc;
  } else if (text.includes('wapda')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-wapda-town') || matchedSoc;
  } else if (text.includes('model town')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-model-town') || matchedSoc;
  } else if (text.includes('johar')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-johar-town') || matchedSoc;
  } else if (text.includes('phase 7') || text.includes('dha 7')) {
    matchedSoc = VERIFIED_PAKISTANI_SOCIETIES.find((s) => s.id === 'soc-dha-p7') || matchedSoc;
  }

  const defaultBedsByPlot: Record<string, number> = {
    '3 Marla': 2,
    '5 Marla': 3,
    '7 Marla': 4,
    '10 Marla': 4,
    '1 Kanal': 5,
    Custom: 4,
  };
  let bedrooms = defaultBedsByPlot[plotSizeLabel] ?? 4;
  const bedMatch = text.match(/(\d+)\s*(?:bed|bedroom|bedrooms|kamra|kamray|room|rooms)/);
  if (bedMatch) {
    bedrooms = Math.min(12, Math.max(1, Number(bedMatch[1])));
  } else if (/\bteen\s*(?:bed|kamray)\b/.test(text)) {
    bedrooms = 3;
  } else if (/\bchar\s*(?:bed|kamray)\b|\bchaar\s*(?:bed|kamray)\b/.test(text)) {
    bedrooms = 4;
  } else if (/\bpanch\s*(?:bed|kamray)\b/.test(text)) {
    bedrooms = 5;
  }

  let bathrooms = Math.min(14, bedrooms + 1);
  const bathMatch = text.match(/(\d+)\s*(?:bath|bathroom|bathrooms|washroom|washrooms)/);
  if (bathMatch) {
    bathrooms = Math.min(14, Math.max(1, Number(bathMatch[1])));
  }

  let parsedBudgetPkr: number | null = null;
  const croreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:crore|cr|karor|karore)/);
  const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|lacs|lakhs)/);
  if (croreMatch) {
    parsedBudgetPkr = Math.round(Number(croreMatch[1]) * 10_000_000);
  } else if (lakhMatch) {
    parsedBudgetPkr = Math.round(Number(lakhMatch[1]) * 100_000);
  }

  let architecturalStyle: ParsedWizardRequirements['architecturalStyle'] = 'Modern';
  if (text.includes('spanish')) architecturalStyle = 'Spanish';
  else if (text.includes('mediterranean')) architecturalStyle = 'Mediterranean';
  else if (text.includes('traditional') || text.includes('desi') || text.includes('mughal'))
    architecturalStyle = 'Traditional Pakistani';
  else if (text.includes('minimal')) architecturalStyle = 'Minimalist';
  else if (text.includes('contemporary')) architecturalStyle = 'Contemporary';
  else if (text.includes('luxury') || text.includes('shandar') || text.includes('vip'))
    architecturalStyle = 'Luxury';

  let budgetTier: ParsedWizardRequirements['budgetTier'] = 'Premium';
  if (text.includes('economy') || text.includes('sasta') || text.includes('low budget')) {
    budgetTier = 'Economy';
  } else if (text.includes('standard') || text.includes('normal')) {
    budgetTier = 'Standard';
  } else if (text.includes('luxury') || text.includes('vip') || text.includes('ultra')) {
    budgetTier = 'Luxury';
  } else if (parsedBudgetPkr) {
    const refStd = calculateLiveBudgetFromDbRates(
      plotSizeLabel === 'Custom' ? '10 Marla' : plotSizeLabel,
      'Standard'
    ).totalEstimatedPkr;
    if (parsedBudgetPkr < refStd * 0.88) budgetTier = 'Economy';
    else if (parsedBudgetPkr <= refStd * 1.12) budgetTier = 'Standard';
    else if (parsedBudgetPkr <= refStd * 1.38) budgetTier = 'Premium';
    else budgetTier = 'Luxury';
  }

  const isCornerPlot = text.includes('corner') || text.includes('konay');
  let orientation: ParsedWizardRequirements['orientation'] = 'North';
  if (text.includes('east') || text.includes('mashriq')) orientation = 'East';
  else if (text.includes('south') || text.includes('junoob')) orientation = 'South';
  else if (text.includes('west') || text.includes('maghrib')) orientation = 'West';

  const basement = text.includes('basement') || text.includes('tehkhana');
  const homeOffice = text.includes('office') || text.includes('study') || text.includes('daftar');
  const servantRoom =
    text.includes('servant') || plotSizeLabel === '10 Marla' || plotSizeLabel === '1 Kanal';
  const lawn =
    !text.includes('no lawn') && (text.includes('lawn') || text.includes('baghicha') || widthFt >= 25);

  return ParsedWizardRequirementsSchema.parse({
    plotSizeLabel,
    widthFt,
    lengthFt,
    societyArea: matchedSoc.name,
    city: matchedSoc.city,
    latitude: matchedSoc.latitude,
    longitude: matchedSoc.longitude,
    orientation,
    isCornerPlot,
    bedrooms,
    bathrooms,
    kitchens: plotSizeLabel === '3 Marla' || plotSizeLabel === '5 Marla' ? 1 : 2,
    drawingRoom: true,
    diningRoom: plotSizeLabel !== '3 Marla',
    tvLounge: true,
    garageCars: plotSizeLabel === '1 Kanal' ? 3 : plotSizeLabel === '10 Marla' ? 2 : 1,
    storeRoom: true,
    servantRoom,
    laundry: true,
    terrace: true,
    balcony: true,
    lawn,
    homeOffice,
    basement,
    architecturalStyle,
    budgetTier,
    parsedBudgetPkr,
    summaryExplanation: `Parsed ${plotSizeLabel} (${widthFt}×${lengthFt} ft) in ${matchedSoc.name}, ${bedrooms} Bedrooms, ${bathrooms} Bathrooms, ${architecturalStyle} style, ${budgetTier} tier${
      parsedBudgetPkr ? ` (PKR ${parsedBudgetPkr.toLocaleString('en-PK')})` : ''
    }${basement ? ', with Basement' : ''}.`,
  });
}

export function generateInteriorRoomPackages() {
  const allProducts = getAllProducts();

  const bySku = (sku: string) =>
    allProducts.find((p) => String(p.sku).toUpperCase() === sku.toUpperCase());

  const findCheaperAlternative = (sku: string, category: string, currentPrice: number) => {
    const cheaper = allProducts
      .filter(
        (p) =>
          String(p.category) === category &&
          String(p.sku).toUpperCase() !== sku.toUpperCase() &&
          Number(p.price_pkr_min) < currentPrice
      )
      .sort((a, b) => Number(b.price_pkr_min) - Number(a.price_pkr_min));
    return cheaper[0] || null;
  };

  const roomConfigs = [
    {
      roomKey: 'master-bedroom',
      roomName: 'Ground Master Bedroom Suite',
      wallPalette: { name: 'Warm Alabaster & Champagne Walnut', hexPrimary: '#F3EFE6', hexAccent: '#6B4A31' },
      aiConcepts: [
        'Recessed perimeter gypsum cove ceiling with 2700K dimmable warm LED strip',
        'Floor-to-ceiling sheer linen + blackout velvet drapery track',
        'Concealed walk-in wardrobe joinery with fluted bronze glass shutters',
      ],
      recommendedSkus: ['FNT-BED-005', 'FNT-CHR-001', 'FNT-WAL-011'],
    },
    {
      roomKey: 'tv-lounge',
      roomName: 'Central Family TV Lounge',
      wallPalette: { name: 'Soft Travertine & Brushed Brass', hexPrimary: '#EFECE4', hexAccent: '#C5A059' },
      aiConcepts: [
        'Acoustic slatted oak media backdrop with floating low-glare cove ceiling',
        'Hand-tufted neutral wool area rug (10×13 ft concept)',
      ],
      recommendedSkus: ['FNT-SOF-001', 'FNT-TBL-011', 'FNT-TBL-008'],
    },
    {
      roomKey: 'drawing-room',
      roomName: 'Formal Guest Drawing Room',
      wallPalette: { name: 'Ivory Silk Nova Metallic & Charcoal Trim', hexPrimary: '#F6F3EC', hexAccent: '#1E2025' },
      aiConcepts: [
        'Statement brass chandelier centerpiece + symmetrical wall sconce framing',
        'Ziarat/Carrara marble inlay border flooring concept',
      ],
      recommendedSkus: ['FNT-SOF-006', 'FNT-TBL-007', 'FNT-WAL-005'],
    },
    {
      roomKey: 'dining-room',
      roomName: 'Formal Dining & Entrance Foyer',
      wallPalette: { name: 'Marblized Stone & Warm Bronze', hexPrimary: '#F5F1E8', hexAccent: '#9F7B38' },
      aiConcepts: [
        'Linear suspended brass dining pendant bar (3000K CRI 95+)',
        'Indoor olive/ficus architectural planter beside foyer console',
      ],
      recommendedSkus: ['FNT-TBL-001', 'FNT-TBL-003', 'FNT-WAL-006'],
    },
    {
      roomKey: 'ff-master',
      roomName: 'First Floor Master Suite & Stair Hall',
      wallPalette: { name: 'Sandstone Cashmere & Smoked Oak', hexPrimary: '#F0EBE0', hexAccent: '#5C3D28' },
      aiConcepts: [
        'Double-height stairwell linear chandelier drop & skylight diffuser',
        'Layered acoustic upholstered bedwall lighting',
      ],
      recommendedSkus: ['FNT-BED-007', 'FNT-WAL-012', 'FNT-WAL-008'],
    },
    {
      roomKey: 'home-office',
      roomName: 'Executive Home Office / Study',
      wallPalette: { name: 'Architectural Slate & Walnut Veneer', hexPrimary: '#EBE8E0', hexAccent: '#2D3038' },
      aiConcepts: ['Glare-free 4000K task downlighting & concealed floor power box'],
      recommendedSkus: ['FNT-OFC-005', 'FNT-SOF-012', 'FNT-WAL-002'],
    },
  ];

  return roomConfigs.map((rc) => {
    const verifiedProducts = rc.recommendedSkus
      .map((sku) => bySku(sku))
      .filter(Boolean)
      .map((prod) => {
        const p = prod as Record<string, unknown>;
        const alt = findCheaperAlternative(
          String(p.sku),
          String(p.category),
          Number(p.price_pkr_min)
        );
        return {
          ...p,
          sourceBadge: 'VERIFIED FANTAC CATALOG PRODUCT',
          cheaperAlternative: alt
            ? {
                id: alt.id,
                sku: alt.sku,
                name: alt.name,
                price_pkr_min: alt.price_pkr_min,
                savings_pkr: Number(p.price_pkr_min) - Number(alt.price_pkr_min),
              }
            : null,
        };
      });

    const roomFurnitureTotalPkr = verifiedProducts.reduce(
      (sum, p) => sum + Number((p as Record<string, unknown>).price_pkr_min || 0),
      0
    );

    return {
      ...rc,
      verifiedProducts,
      roomFurnitureTotalPkr,
    };
  });
}
