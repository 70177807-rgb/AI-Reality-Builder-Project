import { z } from 'zod';
import { PAKISTAN_PLOT_PRESETS } from '@/lib/utils';

/**
 * Pure, deterministic, isomorphic architectural, BOQ, budget & customization
 * JSON engines (zero Node/SQLite imports — safe for both Server & Client).
 * Live database rows (`rates`, `products`, `bylaws`) are injected from SQL on the server.
 */

export const BudgetAllocationSchema = z.object({
  plotSizeLabel: z.string(),
  coveredSqft: z.number().positive(),
  tier: z.enum(['Economy', 'Standard', 'Premium', 'Luxury', 'Custom']),
  greyStructurePkr: z.number().nonnegative(),
  finishingPkr: z.number().nonnegative(),
  interiorDesignPkr: z.number().nonnegative(),
  furniturePkr: z.number().nonnegative(),
  decorationPkr: z.number().nonnegative(),
  landscapingPkr: z.number().nonnegative(),
  totalEstimatedPkr: z.number().nonnegative(),
  costPerSqftPkr: z.number().nonnegative(),
  uncertaintyPct: z.number(),
  priceReferenceDate: z.string(),
  assumptionsNote: z.string(),
  cheaperAlternatives: z.array(
    z.object({
      title: z.string(),
      estimatedSavingsPkr: z.number(),
      description: z.string(),
    })
  ),
});

export type ValidatedBudgetAllocation = z.infer<typeof BudgetAllocationSchema>;

export function computeBudgetFromRatesList(
  rates: Array<Record<string, unknown>>,
  plotSizeLabel: string,
  tier: 'Economy' | 'Standard' | 'Premium' | 'Luxury' = 'Premium',
  customCoveredSqft?: number
): ValidatedBudgetAllocation {
  const preset = PAKISTAN_PLOT_PRESETS[plotSizeLabel] ?? PAKISTAN_PLOT_PRESETS['10 Marla'];
  const coveredSqft =
    customCoveredSqft && customCoveredSqft > 300
      ? customCoveredSqft
      : preset.coveredSqftTwoFloor;

  const findRate = (id: string, fallback: number) => {
    const row = rates.find((r) => r.id === id);
    return row ? Number(row.rate_pkr_default) : fallback;
  };

  const latestDate =
    (rates[0]?.price_date as string | undefined) ||
    new Date().toISOString().slice(0, 10);

  const cementBag = findRate('mat-cement-opc', 1590);
  const steelTon = findRate('mat-steel-g60', 258000);
  const bricks1000 = findRate('mat-bricks-awal', 23000);
  const labourSqft = findRate('mat-labour-contract', 1180);

  const rawGreyPerSqft =
    cementBag * 0.42 +
    (steelTon / 1000) * 4.2 +
    (bricks1000 / 1000) * 36 +
    460 +
    labourSqft * 0.58;

  const finishingBasePerSqft =
    findRate('mat-electrical-copper', 620) +
    findRate('mat-plumbing-pprc', 540) +
    findRate('mat-flooring-porcelain', 1150) +
    findRate('mat-paint-emulsion', 380) +
    findRate('mat-doors-windows', 980) +
    labourSqft * 0.42;

  const tierMultiplier: Record<
    typeof tier,
    { grey: number; finish: number; furn: number }
  > = {
    Economy: { grey: 0.92, finish: 0.78, furn: 0.55 },
    Standard: { grey: 1.0, finish: 1.0, furn: 0.85 },
    Premium: { grey: 1.06, finish: 1.28, furn: 1.15 },
    Luxury: { grey: 1.14, finish: 1.65, furn: 1.6 },
  };

  const mult = tierMultiplier[tier];
  const greyStructurePkr = Math.round(coveredSqft * rawGreyPerSqft * mult.grey);
  const finishingPkr = Math.round(coveredSqft * finishingBasePerSqft * mult.finish);
  const interiorDesignPkr = Math.round(coveredSqft * 620 * mult.finish);
  const furniturePkr = Math.round(preset.marla * 310000 * mult.furn);
  const decorationPkr = Math.round(preset.marla * 65000 * mult.furn);
  const landscapingPkr = Math.round(preset.marla * 42000 * mult.finish);

  const totalEstimatedPkr =
    greyStructurePkr +
    finishingPkr +
    interiorDesignPkr +
    furniturePkr +
    decorationPkr +
    landscapingPkr;

  return BudgetAllocationSchema.parse({
    plotSizeLabel: preset.label,
    coveredSqft,
    tier,
    greyStructurePkr,
    finishingPkr,
    interiorDesignPkr,
    furniturePkr,
    decorationPkr,
    landscapingPkr,
    totalEstimatedPkr,
    costPerSqftPkr: Math.round((greyStructurePkr + finishingPkr) / coveredSqft),
    uncertaintyPct: 10,
    priceReferenceDate: latestDate,
    assumptionsNote: `Calculated live from Lahore SQL material_rates (${latestDate}) for ${coveredSqft.toLocaleString()} sq.ft. covered area. Preliminary planning estimate (±10% market range); requires verified contractor & PEC structural quotations.`,
    cheaperAlternatives: [
      {
        title: 'Switch Imported Marble to AAA Pakistani Porcelain Tiles',
        estimatedSavingsPkr: Math.round(coveredSqft * 340),
        description:
          'Use 24×48 local AAA porcelain tiles in bedrooms while keeping marble in the main foyer.',
      },
      {
        title: 'Optimize Fantac Living & Drawing Seating Tier',
        estimatedSavingsPkr: Math.round(furniturePkr * 0.22),
        description:
          'Pair Fantac FF Living Curve Sofa (PKR 250,000) & Mini Drawing Room 2+1 (PKR 420,000) for initial move-in.',
      },
      {
        title: 'Engineered Ash Veneer Doors for Upper Floor',
        estimatedSavingsPkr: Math.round(coveredSqft * 185),
        description:
          'Use solid hardwood on the main entrance door and seasoned engineered ash veneer on internal bedroom doors.',
      },
    ],
  });
}

// FLOOR PLAN & ELEVATION ENGINE
export const RoomBoxSchema = z.object({
  id: z.string(),
  name: z.string(),
  xFt: z.number(),
  yFt: z.number(),
  widthFt: z.number(),
  lengthFt: z.number(),
  zone: z.enum(['public', 'family', 'private', 'service', 'outdoor']),
  doors: z.array(z.enum(['N', 'S', 'E', 'W'])),
  windows: z.array(z.enum(['N', 'S', 'E', 'W'])),
});

export const FloorPlanConceptSchema = z.object({
  conceptIndex: z.number(),
  conceptName: z.string(),
  style: z.string(),
  designPhilosophy: z.string(),
  plotWidthFt: z.number(),
  plotLengthFt: z.number(),
  setbacksFt: z.object({ front: z.number(), rear: z.number(), side: z.number() }),
  totalCoveredSqft: z.number(),
  solarKwRecommended: z.number(),
  floors: z.array(
    z.object({
      level: z.enum(['Basement', 'Ground Floor', 'First Floor']),
      coveredSqft: z.number(),
      rooms: z.array(RoomBoxSchema),
    })
  ),
  elevations: z.object({
    totalHeightFt: z.number(),
    plinthHeightFt: z.number(),
    groundFloorHeightFt: z.number(),
    firstFloorHeightFt: z.number(),
    parapetFt: z.number(),
    facadeMaterials: z.array(z.string()),
    lightingConcept: z.string(),
    ventilationStrategy: z.string(),
  }),
});

export type ValidatedFloorPlanConcept = z.infer<typeof FloorPlanConceptSchema>;

export function generateThreeArchitecturalConcepts(params: {
  widthFt: number;
  lengthFt: number;
  bedrooms: number;
  style: string;
  includeBasement?: boolean;
  isCorner?: boolean;
}): ValidatedFloorPlanConcept[] {
  const W = Math.max(20, params.widthFt);
  const L = Math.max(30, params.lengthFt);

  const frontSb = L >= 80 ? 15 : L >= 55 ? 10 : 5;
  const rearSb = L >= 80 ? 7 : L >= 55 ? 5 : 3;
  const sideSb = W >= 45 ? 5 : W >= 32 ? 4 : 0;

  const buildW = Number((W - sideSb).toFixed(1));
  const buildL = Number((L - frontSb - rearSb).toFixed(1));
  const x0 = sideSb;
  const y0 = rearSb;

  const styleMaterials: Record<string, string[]> = {
    Modern: ['Honed Travertine Stone Cladding', 'Vertical Burma Teak Louvers', 'Charcoal Anodized Double Glazing', 'Brushed Champagne Gold Fascia'],
    Contemporary: ['Fair-Faced Architectural Concrete', 'Warm Cedar Soffit Planks', 'Frameless Glass Balustrades', 'Matte Slate Aluminium Mullions'],
    Minimalist: ['Pure Alabaster Elastomeric Stucco', 'Flush Concealed Shadow-Gap Joinery', 'Clear Low-E Glass', 'Micro-Cement Plinth'],
    'Traditional Pakistani': ['Hand-Dressed Lahore Red Brick Jali', 'Carved Sheesham Wood Veranda Screen', 'Dholpur Sandstone Cornices', 'Terracotta Courtyard Tile'],
    Mediterranean: ['Warm Ivory Textured Stucco', 'Terracotta Barrel Roof Tile Accents', 'Wrought-Iron Juliet Balconies', 'Arched Limestone Surrounds'],
    Spanish: ['Cream Spanish Stucco', 'Clay Mission Tile Overhangs', 'Arched Colonnade Car Porch', 'Hammered Bronze Lantern Sconces'],
    Luxury: ['Book-Matched Italian/Ziarat White Marble', 'Brushed Brass Architectural Screens', 'Double-Height Tinted Curtain Wall', 'Recessed Linear Grazing LEDs'],
    Custom: ['Travertine & Stucco Composite', 'Vertical Timber Sun-Breakers', 'Low-E Double Glazing', 'Architectural Metal Trim'],
  };

  const variants = [
    {
      index: 1,
      name: `${params.style} Concept A — Courtyard Cross-Ventilated Plan`,
      philosophy: 'Maximizes natural Lahore monsoon cross-breeze and central OTS daylighting while separating guest drawing reception from family TV lounge.',
      splitRatio: 0.48,
    },
    {
      index: 2,
      name: `${params.style} Concept B — Grand Double-Height Entertainer`,
      philosophy: 'Expands the central double-height lobby and open-plan TV lounge + display kitchen sightline overlooking the front landscaped lawn.',
      splitRatio: 0.52,
    },
    {
      index: 3,
      name: `${params.style} Concept C — Dual-Zone Family Privacy Suite`,
      philosophy: 'Prioritizes acoustic & visual family privacy with an isolated front guest wing, dedicated service corridor, and oversized rear master suite.',
      splitRatio: 0.45,
    },
  ];

  const gfBeds = Math.max(1, Math.floor(params.bedrooms / 2));
  const ffBeds = Math.max(1, params.bedrooms - gfBeds);

  return variants.map((v) => {
    const leftW = Number((buildW * v.splitRatio).toFixed(1));
    const rightW = Number((buildW - leftW).toFixed(1));
    const rearBandL = Number((buildL * 0.34).toFixed(1));
    const midBandL = Number((buildL * 0.34).toFixed(1));
    const frontBandL = Number((buildL - rearBandL - midBandL).toFixed(1));

    const groundRooms: Array<z.infer<typeof RoomBoxSchema>> = [
      {
        id: `c${v.index}-gf-rear-ots`,
        name: 'Rear Setback & Ventilation Passage',
        xFt: 0,
        yFt: 0,
        widthFt: W,
        lengthFt: rearSb,
        zone: 'outdoor',
        doors: ['S'],
        windows: ['N'],
      },
      {
        id: `c${v.index}-gf-master`,
        name: 'Ground Master Suite + Dress/Bath',
        xFt: x0,
        yFt: y0,
        widthFt: leftW,
        lengthFt: rearBandL,
        zone: 'private',
        doors: ['S'],
        windows: ['N', params.isCorner ? 'W' : 'N'],
      },
      {
        id: `c${v.index}-gf-kitchen`,
        name: gfBeds >= 2 ? 'Guest Bedroom + Attached Bath' : 'Main Grease & Display Kitchen',
        xFt: Number((x0 + leftW).toFixed(1)),
        yFt: y0,
        widthFt: rightW,
        lengthFt: rearBandL,
        zone: gfBeds >= 2 ? 'private' : 'service',
        doors: ['S', 'N'],
        windows: ['N', 'E'],
      },
      {
        id: `c${v.index}-gf-lounge`,
        name: 'Central Family TV Lounge',
        xFt: x0,
        yFt: Number((y0 + rearBandL).toFixed(1)),
        widthFt: leftW,
        lengthFt: midBandL,
        zone: 'family',
        doors: ['E', 'S'],
        windows: ['W'],
      },
      {
        id: `c${v.index}-gf-dining-stair`,
        name: gfBeds >= 2 ? 'Kitchen, Dining & Staircase Hall' : 'Formal Dining & Staircase Foyer',
        xFt: Number((x0 + leftW).toFixed(1)),
        yFt: Number((y0 + rearBandL).toFixed(1)),
        widthFt: rightW,
        lengthFt: midBandL,
        zone: 'family',
        doors: ['W', 'S'],
        windows: ['E'],
      },
      {
        id: `c${v.index}-gf-drawing`,
        name: 'Formal Drawing Room + Powder',
        xFt: x0,
        yFt: Number((y0 + rearBandL + midBandL).toFixed(1)),
        widthFt: leftW,
        lengthFt: frontBandL,
        zone: 'public',
        doors: ['E', 'S'],
        windows: ['S'],
      },
      {
        id: `c${v.index}-gf-porch`,
        name: `Covered Car Porch (${W >= 35 ? '2 Cars' : '1 Car'})`,
        xFt: Number((x0 + leftW).toFixed(1)),
        yFt: Number((y0 + rearBandL + midBandL).toFixed(1)),
        widthFt: rightW,
        lengthFt: frontBandL,
        zone: 'outdoor',
        doors: ['N', 'W'],
        windows: [],
      },
      {
        id: `c${v.index}-gf-lawn`,
        name: 'Front Landscaped Lawn & Gate',
        xFt: 0,
        yFt: Number((L - frontSb).toFixed(1)),
        widthFt: W,
        lengthFt: frontSb,
        zone: 'outdoor',
        doors: ['S'],
        windows: [],
      },
    ];

    const firstFloorRooms: Array<z.infer<typeof RoomBoxSchema>> = [
      {
        id: `c${v.index}-ff-bed1`,
        name: 'FF Master Bedroom + Walk-In Dress',
        xFt: x0,
        yFt: y0,
        widthFt: leftW,
        lengthFt: rearBandL,
        zone: 'private',
        doors: ['S'],
        windows: ['N'],
      },
      {
        id: `c${v.index}-ff-bed2`,
        name: ffBeds >= 2 ? 'FF Bedroom 2 + Attached Bath' : 'Home Office / Study Suite',
        xFt: Number((x0 + leftW).toFixed(1)),
        yFt: y0,
        widthFt: rightW,
        lengthFt: rearBandL,
        zone: 'private',
        doors: ['S'],
        windows: ['N', 'E'],
      },
      {
        id: `c${v.index}-ff-lounge`,
        name: 'Upper Family Lounge & Pantry',
        xFt: x0,
        yFt: Number((y0 + rearBandL).toFixed(1)),
        widthFt: leftW,
        lengthFt: midBandL,
        zone: 'family',
        doors: ['E', 'S'],
        windows: ['W'],
      },
      {
        id: `c${v.index}-ff-stair-laundry`,
        name: ffBeds >= 3 ? 'FF Bedroom 3 & Stair Lobby' : 'Stair Atrium, Store & Laundry',
        xFt: Number((x0 + leftW).toFixed(1)),
        yFt: Number((y0 + rearBandL).toFixed(1)),
        widthFt: rightW,
        lengthFt: midBandL,
        zone: 'service',
        doors: ['W', 'S'],
        windows: ['E'],
      },
      {
        id: `c${v.index}-ff-terrace`,
        name: 'Cantilevered Front Terrace & Balcony',
        xFt: x0,
        yFt: Number((y0 + rearBandL + midBandL).toFixed(1)),
        widthFt: buildW,
        lengthFt: frontBandL,
        zone: 'outdoor',
        doors: ['N'],
        windows: ['S'],
      },
    ];

    const gfSqft = Math.round(buildW * buildL);
    const ffSqft = Math.round(
      buildW * (rearBandL + midBandL) + buildW * frontBandL * 0.45
    );
    const bsmtSqft = params.includeBasement
      ? Math.round(buildW * (rearBandL + midBandL))
      : 0;

    const floors: ValidatedFloorPlanConcept['floors'] = [];
    if (params.includeBasement) {
      floors.push({
        level: 'Basement',
        coveredSqft: bsmtSqft,
        rooms: [
          {
            id: `c${v.index}-bs-theatre`,
            name: 'Basement Home Theatre & Majlis Lounge',
            xFt: x0,
            yFt: y0,
            widthFt: leftW,
            lengthFt: Number((rearBandL + midBandL).toFixed(1)),
            zone: 'family',
            doors: ['E'],
            windows: ['N'],
          },
          {
            id: `c${v.index}-bs-office-bed`,
            name: 'Basement Guest Suite, Gym & Staircase Core',
            xFt: Number((x0 + leftW).toFixed(1)),
            yFt: y0,
            widthFt: rightW,
            lengthFt: Number((rearBandL + midBandL).toFixed(1)),
            zone: 'private',
            doors: ['W'],
            windows: ['N'],
          },
        ],
      });
    }

    floors.push({ level: 'Ground Floor', coveredSqft: gfSqft, rooms: groundRooms });
    floors.push({ level: 'First Floor', coveredSqft: ffSqft, rooms: firstFloorRooms });

    const totalCoveredSqft = gfSqft + ffSqft + bsmtSqft;
    const solarKwRecommended = W >= 45 ? 15 : W >= 32 ? 10 : 6;

    return FloorPlanConceptSchema.parse({
      conceptIndex: v.index,
      conceptName: v.name,
      style: params.style,
      designPhilosophy: v.philosophy,
      plotWidthFt: W,
      plotLengthFt: L,
      setbacksFt: { front: frontSb, rear: rearSb, side: sideSb },
      totalCoveredSqft,
      solarKwRecommended,
      floors,
      elevations: {
        totalHeightFt: 34.5,
        plinthHeightFt: 2.5,
        groundFloorHeightFt: 11.5,
        firstFloorHeightFt: 11.0,
        parapetFt: 3.5,
        facadeMaterials: styleMaterials[params.style] ?? styleMaterials.Modern,
        lightingConcept:
          'Warm 3000K recessed soffit downlights, vertical wall-grazing LED strips & low-glare driveway bollards.',
        ventilationStrategy:
          'Dual-aspect operable casement windows paired with rear/side OTS thermal stack shaft.',
      },
    });
  });
}

// GREY STRUCTURE BOQ & CASHFLOW PURE ENGINE
export function computeGreyStructureAndCashflowFromRates(
  rates: Array<Record<string, unknown>>,
  params: {
    coveredSqft: number;
    plotWidthFt: number;
    plotLengthFt: number;
    includeBasement?: boolean;
    finishingAndInteriorPkr: number;
    fantacFurnitureTotalPkr: number;
  }
) {
  const findRate = (id: string, fb: number) => {
    const row = rates.find((r) => r.id === id);
    return row ? Number(row.rate_pkr_default) : fb;
  };

  const sq = Math.max(600, params.coveredSqft);
  const bsmtFactor = params.includeBasement ? 1.18 : 1.0;

  const cementBags = Math.round(sq * 0.43 * bsmtFactor);
  const steelTons = Number(((sq * 4.35 * bsmtFactor) / 1000).toFixed(2));
  const awalBricks = Math.round(sq * 37);
  const raviSandCft = Math.round(sq * 1.85);
  const chenabSandCft = Math.round(sq * 0.95 * bsmtFactor);
  const crushCft = Math.round(sq * 1.45 * bsmtFactor);

  const cementCost = Math.round(cementBags * findRate('mat-cement-opc', 1590));
  const steelCost = Math.round(steelTons * findRate('mat-steel-g60', 258000));
  const bricksCost = Math.round((awalBricks / 1000) * findRate('mat-bricks-awal', 23000));
  const raviSandCost = Math.round(raviSandCft * findRate('mat-sand-ravi', 85));
  const chenabSandCost = Math.round(chenabSandCft * findRate('mat-sand-chenab', 100));
  const crushCost = Math.round(crushCft * findRate('mat-crush-margalla', 78));
  const civilLabourCost = Math.round(sq * findRate('mat-labour-contract', 1180) * 0.58);
  const excavationProofingMisc = Math.round(sq * 240 * bsmtFactor);

  const totalGreyPkr =
    cementCost +
    steelCost +
    bricksCost +
    raviSandCost +
    chenabSandCost +
    crushCost +
    civilLabourCost +
    excavationProofingMisc;

  const colsX = [
    0,
    Number((params.plotWidthFt * 0.45).toFixed(1)),
    Number((params.plotWidthFt * 0.88).toFixed(1)),
  ];
  const colsY = [
    5,
    Number((params.plotLengthFt * 0.36).toFixed(1)),
    Number((params.plotLengthFt * 0.66).toFixed(1)),
    Number((params.plotLengthFt * 0.88).toFixed(1)),
  ];

  const solarKw = params.plotWidthFt >= 45 ? 15 : params.plotWidthFt >= 32 ? 10 : 6;
  const panelCount = Math.ceil((solarKw * 1000) / 585);
  const estimatedMonthlyUnitsKwh = Math.round(solarKw * 125);

  const furn = params.fantacFurnitureTotalPkr;
  const fin = params.finishingAndInteriorPkr;
  const cashflowMonths = [
    { month: 'Month 1', stage: 'Excavation, Termite Proofing & Foundation Plinth DPC', civilPkr: Math.round(totalGreyPkr * 0.22), finishingPkr: 0, fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 2', stage: 'Ground Floor Brickwork, RCC Columns & Lintel Beams', civilPkr: Math.round(totalGreyPkr * 0.24), finishingPkr: 0, fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 3', stage: 'Ground Floor RCC Roof Slab Pouring & Curing', civilPkr: Math.round(totalGreyPkr * 0.2), finishingPkr: 0, fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 4', stage: 'First Floor Masonry, RCC Columns & Staircase Waist Slab', civilPkr: Math.round(totalGreyPkr * 0.18), finishingPkr: 0, fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 5', stage: 'First Floor Roof Slab, Parapet, Mumty & Water Tank', civilPkr: Math.round(totalGreyPkr * 0.16), finishingPkr: Math.round(fin * 0.1), fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 6', stage: 'Concealed MEP Conduits, PPRC Plumbing & Internal/External Plaster', civilPkr: 0, finishingPkr: Math.round(fin * 0.22), fantacMilestone: 'Fantac Order Lock — 70% Advance Milestone', fantacPkr: Math.round(furn * 0.7) },
    { month: 'Month 7', stage: 'Porcelain/Marble Flooring, False Ceilings & Aluminium Window Frames', civilPkr: 0, finishingPkr: Math.round(fin * 0.26), fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 8', stage: 'Kitchen Cabinetry, Wardrobes, Wood Doors & Base Paint Coats', civilPkr: 0, finishingPkr: Math.round(fin * 0.22), fantacMilestone: 'Fantac Structure Completion — 25% Milestone', fantacPkr: Math.round(furn * 0.25) },
    { month: 'Month 9', stage: 'Sanitary Fixtures, Nova Wall Treatments, Solar Array & Final Paint', civilPkr: 0, finishingPkr: Math.round(fin * 0.2), fantacMilestone: '—', fantacPkr: 0 },
    { month: 'Month 10', stage: 'Fantac Furniture Delivery, Wall Murals Installation & Snag Handover', civilPkr: 0, finishingPkr: 0, fantacMilestone: 'Fantac Pre-Delivery Balance — 5% Milestone', fantacPkr: Math.round(furn * 0.05) },
  ].map((m) => ({
    ...m,
    monthlyTotalPkr: m.civilPkr + m.finishingPkr + m.fantacPkr,
  }));

  return {
    engineerVerificationMandatory: true,
    disclaimer:
      'MANDATORY ENGINEERING NOTICE: Preliminary foundation concepts, column grids, and BOQ quantities are architectural estimates only — never construction-ready structural drawings. Soil bearing capacity testing and PEC-registered Structural Engineer calculations & signatures are mandatory prior to construction.',
    foundationConcept: params.includeBasement
      ? 'Reinforced Concrete Raft Foundation with RCC Retaining Walls & Bituminous Membrane Waterproofing (Subject to Soil Test)'
      : 'Stepped Brick & RCC Strip/Isolated Column Footings with 1.5" DPC Bitumen Layer & Anti-Termite Soil Treatment (Subject to Soil Test)',
    structuralGrid: {
      columnsXFt: colsX,
      columnsYFt: colsY,
      totalColumns: colsX.length * colsY.length,
      slabConcept: '6-inch Two-Way Reinforced Concrete Slab (1:2:4 mix conceptual allowance) with concealed electrical conduit routing',
      staircaseConcept: '3.75 ft wide RCC waist-slab dog-legged flight (Riser: 7", Tread: 11")',
    },
    materialsBoq: [
      { item: 'OPC Cement (50 kg Bags)', quantity: cementBags, unit: 'Bags', unitRatePkr: findRate('mat-cement-opc', 1590), totalPkr: cementCost },
      { item: 'Grade-60 Branded Steel Sarya', quantity: steelTons, unit: 'Metric Tons', unitRatePkr: findRate('mat-steel-g60', 258000), totalPkr: steelCost },
      { item: 'A-Class Awal Kiln Bricks', quantity: awalBricks, unit: 'Bricks', unitRatePkr: Math.round(findRate('mat-bricks-awal', 23000) / 1000), totalPkr: bricksCost },
      { item: 'Washed Ravi Plaster Sand', quantity: raviSandCft, unit: 'CFT', unitRatePkr: findRate('mat-sand-ravi', 85), totalPkr: raviSandCost },
      { item: 'Screened Chenab Concrete Sand', quantity: chenabSandCft, unit: 'CFT', unitRatePkr: findRate('mat-sand-chenab', 100), totalPkr: chenabSandCost },
      { item: 'Margalla / Sargodha Stone Crush', quantity: crushCft, unit: 'CFT', unitRatePkr: findRate('mat-crush-margalla', 78), totalPkr: crushCost },
      { item: 'Skilled Civil Grey Structure Labour', quantity: sq, unit: 'Sq.Ft.', unitRatePkr: Math.round(findRate('mat-labour-contract', 1180) * 0.58), totalPkr: civilLabourCost },
      { item: 'Excavation, Termite, Shuttering & Waterproofing', quantity: sq, unit: 'Sq.Ft.', unitRatePkr: Math.round(240 * bsmtFactor), totalPkr: excavationProofingMisc },
    ],
    totalGreyCostPkr: totalGreyPkr,
    solarAdvisory: {
      recommendedCapacityKw: solarKw,
      panelCount,
      panelSpec: '585W N-Type Monocrystalline Bifacial Panels + Hybrid IP65 Net-Metering Inverter',
      estimatedMonthlyGenerationKwh: estimatedMonthlyUnitsKwh,
      orientationTilt: 'True South (180° Azimuth) @ 31° Lahore Latitude Tilt on Elevated Galvanized Structure',
      roofInsulationTips: [
        'Install 2-inch high-density extruded polystyrene (XPS / Jumbolon) thermal insulation board over roof bitumen coat before mud/tile terracing (reduces upper-floor AC load by 28–35%).',
        'Apply white elastomeric solar-reflective roof cool coat on exposed parapet & mumty slabs.',
        'Use double-glazed Low-E glass on West and South window elevations.',
      ],
    },
    cashflowSchedule: cashflowMonths,
  };
}

// CUSTOMIZATION AI PURE ENGINE
export const CustomizationSnapshotSchema = z.object({
  style: z.string(),
  wallColorHex: z.string(),
  wallColorName: z.string(),
  floorFinish: z.enum(['travertine-marble', 'porcelain-ivory', 'warm-oak-wood', 'charcoal-slate']),
  sofaSku: z.string(),
  sofaName: z.string(),
  sofaPricePkr: z.number(),
  diningSku: z.string(),
  diningName: z.string(),
  diningPricePkr: z.number(),
  masterBedSku: z.string(),
  masterBedName: z.string(),
  masterBedPricePkr: z.number(),
  extraWardrobes: z.number(),
  kitchenLuxuryUpgrade: z.boolean(),
  furnitureRotationDeg: z.number(),
  furnitureScale: z.number(),
  showSolar: z.boolean(),
  estimatedTotalPkr: z.number(),
});

export type CustomizationSnapshot = z.infer<typeof CustomizationSnapshotSchema>;

export function applyNaturalLanguageCustomization(
  command: string,
  current: CustomizationSnapshot
): {
  nextSnapshot: CustomizationSnapshot;
  aiSummary: string;
  costDeltaPkr: number;
} {
  const cmd = command.toLowerCase();
  const next: CustomizationSnapshot = { ...current };
  const notes: string[] = [];

  if (cmd.includes('sofa') || cmd.includes('lounge') || cmd.includes('living')) {
    if (cmd.includes('cheap') || cmd.includes('reduce') || cmd.includes('kam') || cmd.includes('sasta')) {
      next.sofaSku = 'FNT-SOF-003';
      next.sofaName = 'Fantac FF Living Curve Sofa';
      next.sofaPricePkr = 250000;
      notes.push('Swapped living sofa to verified Fantac FF Living Curve Sofa (PKR 250,000)');
    } else if (cmd.includes('theatre') || cmd.includes('cinema') || cmd.includes('vip')) {
      next.sofaSku = 'FNT-SOF-009';
      next.sofaName = 'Fantac Theatre Sofa 3pcs';
      next.sofaPricePkr = 900000;
      notes.push('Upgraded lounge seating to Fantac Theatre Sofa 3pcs (PKR 900,000)');
    } else {
      next.sofaSku = current.sofaSku === 'FNT-SOF-001' ? 'FNT-SOF-002' : 'FNT-SOF-001';
      next.sofaName =
        next.sofaSku === 'FNT-SOF-002'
          ? 'Fantac Living Curve Sofa'
          : 'Fantac Living Room L-Shape Curve Sofa';
      next.sofaPricePkr = next.sofaSku === 'FNT-SOF-002' ? 475000 : 875000;
      notes.push(`Updated living room sofa to ${next.sofaName} (PKR ${next.sofaPricePkr.toLocaleString()})`);
    }
  }

  if (cmd.includes('kitchen') || cmd.includes('bawarchikhana')) {
    next.kitchenLuxuryUpgrade = !cmd.includes('reduce') && !cmd.includes('cheap');
    notes.push(
      next.kitchenLuxuryUpgrade
        ? 'Upgraded kitchen to waterfall quartz island + soft-close European hardware (+PKR 850,000)'
        : 'Standardized kitchen joinery package (-PKR 850,000)'
    );
  }

  if (cmd.includes('wall') || cmd.includes('colour') || cmd.includes('color') || cmd.includes('paint') || cmd.includes('rang')) {
    if (cmd.includes('sage') || cmd.includes('green') || cmd.includes('sabz')) {
      next.wallColorHex = '#D7E0D4';
      next.wallColorName = 'Olive Sage Matte Emulsion';
    } else if (cmd.includes('charcoal') || cmd.includes('dark') || cmd.includes('grey')) {
      next.wallColorHex = '#D4D6DC';
      next.wallColorName = 'Architectural Cool Mist Grey';
    } else if (cmd.includes('warm') || cmd.includes('sand') || cmd.includes('beige')) {
      next.wallColorHex = '#EADFD0';
      next.wallColorName = 'Desert Cashmere Beige';
    } else {
      next.wallColorHex = '#F5F2EB';
      next.wallColorName = 'Signature Alabaster Ivory';
    }
    notes.push(`Updated interior wall finish to ${next.wallColorName} (${next.wallColorHex})`);
  }

  if (cmd.includes('tile') || cmd.includes('floor') || cmd.includes('marble') || cmd.includes('farsh')) {
    if (cmd.includes('wood') || cmd.includes('oak') || cmd.includes('lakri')) {
      next.floorFinish = 'warm-oak-wood';
    } else if (cmd.includes('slate') || cmd.includes('dark')) {
      next.floorFinish = 'charcoal-slate';
    } else if (cmd.includes('porcelain') || cmd.includes('cheap') || cmd.includes('reduce')) {
      next.floorFinish = 'porcelain-ivory';
    } else {
      next.floorFinish = 'travertine-marble';
    }
    notes.push(`Changed 3D floor finish to ${next.floorFinish.replace(/-/g, ' ')}`);
  }

  if (cmd.includes('wardrobe') || cmd.includes('almari')) {
    next.extraWardrobes = current.extraWardrobes + 1;
    notes.push(`Added built-in floor-to-ceiling wardrobe unit #${next.extraWardrobes} (+PKR 240,000)`);
  }

  if (cmd.includes('spanish')) {
    next.style = 'Spanish';
    notes.push('Transitioned exterior architectural language to Spanish Villa');
  } else if (cmd.includes('modern') || cmd.includes('contemporary')) {
    next.style = cmd.includes('contemporary') ? 'Contemporary' : 'Modern';
    notes.push(`Updated exterior elevation style to ${next.style}`);
  } else if (cmd.includes('traditional') || cmd.includes('pakistani')) {
    next.style = 'Traditional Pakistani';
    notes.push('Updated exterior elevation style to Traditional Pakistani');
  }

  if (cmd.includes('reduce') || cmd.includes('cost') || cmd.includes('budget') || cmd.includes('kam')) {
    next.floorFinish = 'porcelain-ivory';
    next.kitchenLuxuryUpgrade = false;
    next.sofaSku = 'FNT-SOF-003';
    next.sofaName = 'Fantac FF Living Curve Sofa';
    next.sofaPricePkr = 250000;
    next.diningSku = 'FNT-OFC-014';
    next.diningName = 'Fantac 6-Person Dining Table';
    next.diningPricePkr = 180000;
    notes.push('Applied value-engineering package: AAA porcelain flooring + compact Fantac seating');
  }

  if (notes.length === 0) {
    notes.push(`Applied architectural refinement for "${command}" and re-verified PKR allocations`);
  }

  const floorDeltaMap: Record<CustomizationSnapshot['floorFinish'], number> = {
    'travertine-marble': 0,
    'porcelain-ivory': -1150000,
    'warm-oak-wood': 420000,
    'charcoal-slate': -380000,
  };

  const prevDynamic =
    current.sofaPricePkr +
    current.diningPricePkr +
    current.masterBedPricePkr +
    current.extraWardrobes * 240000 +
    (current.kitchenLuxuryUpgrade ? 850000 : 0) +
    floorDeltaMap[current.floorFinish];

  const nextDynamic =
    next.sofaPricePkr +
    next.diningPricePkr +
    next.masterBedPricePkr +
    next.extraWardrobes * 240000 +
    (next.kitchenLuxuryUpgrade ? 850000 : 0) +
    floorDeltaMap[next.floorFinish];

  const costDeltaPkr = nextDynamic - prevDynamic;
  next.estimatedTotalPkr = Math.max(4500000, current.estimatedTotalPkr + costDeltaPkr);

  return {
    nextSnapshot: CustomizationSnapshotSchema.parse(next),
    aiSummary: notes.join(' • '),
    costDeltaPkr,
  };
}

export function evaluateBylawComplianceFromList(
  bylaws: Array<Record<string, unknown>>,
  params: {
    authorityCode: string;
    plotWidthFt: number;
    plotLengthFt: number;
    groundCoveredSqft: number;
  }
) {
  const matched =
    bylaws.find((b) => String(b.authority_code) === params.authorityCode) || bylaws[0];

  const plotArea = Math.max(400, params.plotWidthFt * params.plotLengthFt);
  const actualCoveragePct = Number(
    ((params.groundCoveredSqft / plotArea) * 100).toFixed(1)
  );
  const maxAllowedPct = Number(matched?.max_ground_coverage_pct ?? 65);

  return {
    authorityName: String(
      matched?.authority_name || 'Lahore Development Authority (LDA)'
    ),
    maxAllowedCoveragePct: maxAllowedPct,
    actualCoveragePct,
    isCoverageCompliant: actualCoveragePct <= maxAllowedPct,
    requiredSetbacksFt: {
      front: Number(matched?.front_setback_ft ?? 10),
      rear: Number(matched?.rear_setback_ft ?? 5),
      side: Number(matched?.side_setback_ft ?? 5),
    },
    maxHeightFt: Number(matched?.max_height_ft ?? 38),
    officialNotice:
      'Preliminary bylaw verification only. AI plans are never officially approved and must be certified and submitted by a PCATP/PEC-registered professional.',
  };
}
