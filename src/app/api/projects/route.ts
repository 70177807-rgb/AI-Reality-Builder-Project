import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { getDb, getUserProjects, recordVisitorLead } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/db/realtime';
import {
  calculateGreyStructureAndCashflow,
  calculateLiveBudgetFromDbRates,
  generateThreeArchitecturalConcepts,
} from '@/lib/ai/services';
import { PAKISTAN_PLOT_PRESETS } from '@/lib/utils';
import { haversineDistanceKm } from '@/lib/geospatial/lahore-places';

const CreateProjectSchema = z.object({
  title: z.string().trim().min(3, 'Project title must be at least 3 characters.'),
  address: z.string().trim().optional(),
  city: z.string().trim().default('Lahore'),
  societyArea: z.string().trim().min(2, 'Please enter the society or sector (e.g. DHA Phase 6).'),
  plotSizeLabel: z
    .enum(['3 Marla', '5 Marla', '7 Marla', '10 Marla', '1 Kanal', 'Custom'])
    .default('10 Marla'),
  widthFt: z.coerce.number().positive().optional(),
  lengthFt: z.coerce.number().positive().optional(),
  orientation: z
    .enum(['North', 'South', 'East', 'West', 'North-East', 'South-West'])
    .default('North'),
  roadFacing: z.string().trim().default('40 ft Wide Carpeted Street'),
  isCornerPlot: z.boolean().default(false),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  boundaryGeojson: z.string().optional(),
  // Step 2: All 15 Home Requirements
  bedrooms: z.coerce.number().int().min(1).max(12).default(4),
  bathrooms: z.coerce.number().int().min(1).max(14).default(5),
  kitchens: z.coerce.number().int().min(1).max(4).default(2),
  drawingRoom: z.boolean().default(true),
  diningRoom: z.boolean().default(true),
  tvLounge: z.boolean().default(true),
  garageCars: z.coerce.number().int().min(0).max(6).default(2),
  storeRoom: z.boolean().default(true),
  servantRoom: z.boolean().default(true),
  laundry: z.boolean().default(true),
  terrace: z.boolean().default(true),
  balcony: z.boolean().default(true),
  lawn: z.boolean().default(true),
  homeOffice: z.boolean().default(false),
  basement: z.boolean().default(false),
  architecturalStyle: z
    .enum([
      'Modern',
      'Contemporary',
      'Minimalist',
      'Traditional Pakistani',
      'Mediterranean',
      'Spanish',
      'Luxury',
      'Custom',
    ])
    .default('Modern'),
  // Step 3: PKR Budget Allocations
  budgetTier: z
    .enum(['Economy', 'Standard', 'Premium', 'Luxury', 'Custom'])
    .default('Premium'),
  customBudgetPkr: z.coerce.number().positive().optional(),
  greyStructurePkr: z.coerce.number().nonnegative().optional(),
  finishingPkr: z.coerce.number().nonnegative().optional(),
  interiorDesignPkr: z.coerce.number().nonnegative().optional(),
  furniturePkr: z.coerce.number().nonnegative().optional(),
  decorationPkr: z.coerce.number().nonnegative().optional(),
  landscapingPkr: z.coerce.number().nonnegative().optional(),
  romanUrduOrNotes: z.string().trim().max(1500).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const projects = getUserProjects(user.id);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Please sign in to create and save projects.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = CreateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid project details.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const preset =
      PAKISTAN_PLOT_PRESETS[data.plotSizeLabel] ?? PAKISTAN_PLOT_PRESETS['10 Marla'];
    const widthFt = data.widthFt ?? preset.widthFt;
    const lengthFt = data.lengthFt ?? preset.lengthFt;
    const totalAreaSqft = Math.round(widthFt * lengthFt);

    // Generate 3 consistent architectural concepts immediately so 2D/3D/Grey studios have consistent dimensions
    const concepts = generateThreeArchitecturalConcepts({
      widthFt,
      lengthFt,
      bedrooms: data.bedrooms,
      style: data.architecturalStyle,
      includeBasement: data.basement,
      isCorner: data.isCornerPlot,
    });
    const primaryConcept = concepts[0];

    const calcTier = data.budgetTier === 'Custom' ? 'Premium' : data.budgetTier;
    const liveAllocation = calculateLiveBudgetFromDbRates(
      data.plotSizeLabel === 'Custom' ? '10 Marla' : data.plotSizeLabel,
      calcTier,
      primaryConcept.totalCoveredSqft
    );

    const greyPkr = data.greyStructurePkr ?? liveAllocation.greyStructurePkr;
    const finishPkr = data.finishingPkr ?? liveAllocation.finishingPkr;
    const interiorPkr = data.interiorDesignPkr ?? liveAllocation.interiorDesignPkr;
    const furnPkr = data.furniturePkr ?? liveAllocation.furniturePkr;
    const decorPkr = data.decorationPkr ?? liveAllocation.decorationPkr;
    const landPkr = data.landscapingPkr ?? liveAllocation.landscapingPkr;

    const totalBudgetPkr = data.customBudgetPkr
      ? Math.round(data.customBudgetPkr)
      : greyPkr + finishPkr + interiorPkr + furnPkr + decorPkr + landPkr;

    const lat = data.latitude ?? 31.4739;
    const lng = data.longitude ?? 74.4485;
    const distFantac = haversineDistanceKm(lat, lng, 31.4612, 74.4377);
    const distLda = haversineDistanceKm(lat, lng, 31.4697, 74.2728);

    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();
    const db = getDb();

    db.prepare(`
      INSERT INTO projects (
        id, user_id, title, status, city, society_area, plot_size_label,
        total_area_sqft, architectural_style, budget_tier, total_budget_pkr,
        estimated_cost_pkr, created_at, updated_at
      ) VALUES (?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      projectId,
      user.id,
      data.title,
      data.city,
      data.societyArea,
      data.plotSizeLabel,
      totalAreaSqft,
      data.architecturalStyle,
      data.budgetTier,
      totalBudgetPkr,
      liveAllocation.totalEstimatedPkr,
      now,
      now
    );

    db.prepare(`
      INSERT INTO plot_information (
        id, project_id, address, city, society_area, plot_size_label,
        width_ft, length_ft, total_area_sqft, orientation, road_facing,
        is_corner_plot, latitude, longitude, boundary_geojson,
        distance_to_fantac_km, distance_to_lda_km, survey_disclaimer_accepted, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      crypto.randomUUID(),
      projectId,
      data.address || `${data.societyArea}, ${data.city}`,
      data.city,
      data.societyArea,
      data.plotSizeLabel,
      widthFt,
      lengthFt,
      totalAreaSqft,
      data.orientation,
      data.roadFacing,
      data.isCornerPlot ? 1 : 0,
      lat,
      lng,
      data.boundaryGeojson ?? null,
      distFantac,
      distLda,
      now
    );

    db.prepare(`
      INSERT INTO home_requirements (
        id, project_id, bedrooms, bathrooms, kitchens, drawing_room, dining_room,
        tv_lounge, garage_cars, store_room, servant_room, laundry, terrace, balcony,
        lawn, home_office, basement, natural_language_notes, roman_urdu_input, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      projectId,
      data.bedrooms,
      data.bathrooms,
      data.kitchens,
      data.drawingRoom ? 1 : 0,
      data.diningRoom ? 1 : 0,
      data.tvLounge ? 1 : 0,
      data.garageCars,
      data.storeRoom ? 1 : 0,
      data.servantRoom ? 1 : 0,
      data.laundry ? 1 : 0,
      data.terrace ? 1 : 0,
      data.balcony ? 1 : 0,
      data.lawn ? 1 : 0,
      data.homeOffice ? 1 : 0,
      data.basement ? 1 : 0,
      data.romanUrduOrNotes ?? null,
      data.romanUrduOrNotes ?? null,
      now
    );

    db.prepare(`
      INSERT INTO budgets (
        id, project_id, tier, total_budget_pkr, grey_structure_pkr, finishing_pkr,
        interior_design_pkr, furniture_pkr, decoration_pkr, landscaping_pkr,
        price_reference_date, uncertainty_pct, assumptions_note, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      projectId,
      data.budgetTier,
      totalBudgetPkr,
      greyPkr,
      finishPkr,
      interiorPkr,
      furnPkr,
      decorPkr,
      landPkr,
      liveAllocation.priceReferenceDate,
      liveAllocation.uncertaintyPct,
      liveAllocation.assumptionsNote,
      now
    );

    // Persist all 3 generated architectural concepts & floor plans into SQL
    const insertFloorPlan = db.prepare(`
      INSERT INTO floor_plans (id, project_id, concept_index, floor_level, layout_json, total_covered_sqft, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertArchDesign = db.prepare(`
      INSERT INTO architectural_designs (id, project_id, style, concept_name, elevations_json, ventilation_lighting_json, solar_kw_recommended, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of concepts) {
      insertArchDesign.run(
        crypto.randomUUID(),
        projectId,
        c.style,
        c.conceptName,
        JSON.stringify(c.elevations),
        JSON.stringify({
          philosophy: c.designPhilosophy,
          setbacksFt: c.setbacksFt,
        }),
        c.solarKwRecommended,
        now
      );
      for (const fl of c.floors) {
        insertFloorPlan.run(
          crypto.randomUUID(),
          projectId,
          c.conceptIndex,
          fl.level,
          JSON.stringify(fl.rooms),
          fl.coveredSqft,
          now
        );
      }
    }

    // Persist Grey Structure BOQ & Cashflow Estimate into SQL
    const greyReport = calculateGreyStructureAndCashflow({
      coveredSqft: primaryConcept.totalCoveredSqft,
      plotWidthFt: widthFt,
      plotLengthFt: lengthFt,
      includeBasement: data.basement,
      finishingAndInteriorPkr: finishPkr + interiorPkr,
      fantacFurnitureTotalPkr: furnPkr,
    });

    db.prepare(`
      INSERT INTO grey_structure_estimates (
        id, project_id, structural_grid_json, material_quantities_json,
        total_grey_cost_pkr, engineer_verification_required, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, ?)
    `).run(
      crypto.randomUUID(),
      projectId,
      JSON.stringify({
        foundationConcept: greyReport.foundationConcept,
        structuralGrid: greyReport.structuralGrid,
        solarAdvisory: greyReport.solarAdvisory,
        cashflowSchedule: greyReport.cashflowSchedule,
      }),
      JSON.stringify(greyReport.materialsBoq),
      greyReport.totalGreyCostPkr,
      now
    );

    // Seed Baseline Version 1 into design_versions SQL table
    const initialSnapshot = {
      style: data.architecturalStyle,
      wallColorHex: '#F5F2EB',
      wallColorName: 'Signature Alabaster Ivory',
      floorFinish: 'travertine-marble',
      sofaSku: 'FNT-SOF-001',
      sofaName: 'Fantac Living Room L-Shape Curve Sofa',
      sofaPricePkr: 875000,
      diningSku: 'FNT-TBL-001',
      diningName: 'Fantac Dining Table + 8 Chairs',
      diningPricePkr: 1450000,
      masterBedSku: 'FNT-BED-005',
      masterBedName: 'Fantac Master Bedroom Bedset',
      masterBedPricePkr: 770000,
      extraWardrobes: 0,
      kitchenLuxuryUpgrade: false,
      furnitureRotationDeg: 0,
      furnitureScale: 1,
      showSolar: true,
      estimatedTotalPkr: totalBudgetPkr,
    };

    db.prepare(`
      INSERT INTO design_versions (
        id, project_id, version_number, change_command, snapshot_json,
        previous_cost_pkr, new_cost_pkr, created_at
      ) VALUES (?, ?, 1, 'Initial Wizard Baseline v1', ?, ?, ?, ?)
    `).run(
      crypto.randomUUID(),
      projectId,
      JSON.stringify(initialSnapshot),
      totalBudgetPkr,
      totalBudgetPkr,
      now
    );

    recordVisitorLead({
      user_id: user.id,
      visitor_name: user.full_name,
      email: user.email,
      phone: user.phone,
      source_page: '/projects/new',
      action_type: 'wizard_project_created',
      plot_address: `${data.societyArea}, ${data.city}`,
      plot_size: data.plotSizeLabel,
      latitude: lat,
      longitude: lng,
      budget_pkr: totalBudgetPkr,
      quotation_notes: data.romanUrduOrNotes ?? null,
    });

    emitRealtimeEvent('projects', 'insert', { projectId, title: data.title });

    return NextResponse.json({
      ok: true,
      projectId,
      allocation: liveAllocation,
      conceptsCount: concepts.length,
    });
  } catch (err) {
    console.error('[CREATE PROJECT ERROR]', err);
    return NextResponse.json({ error: 'Unable to save project.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing project id.' }, { status: 400 });
  }

  const db = getDb();
  const res = db
    .prepare('DELETE FROM projects WHERE id = ? AND user_id = ?')
    .run(id, user.id);

  if (res.changes === 0) {
    return NextResponse.json({ error: 'Project not found or access denied.' }, { status: 404 });
  }

  emitRealtimeEvent('projects', 'delete', { projectId: id });
  return NextResponse.json({ ok: true });
}
