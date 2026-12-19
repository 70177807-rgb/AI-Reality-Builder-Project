import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb, toPlainRow, toPlainRows } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/db/realtime';
import {
  applyNaturalLanguageCustomization,
  CustomizationSnapshotSchema,
  generateThreeArchitecturalConcepts,
} from '@/lib/ai/services';
import { haversineDistanceKm } from '@/lib/geospatial/lahore-places';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { id } = await context.params;
  const db = getDb();

  const project = toPlainRow(
    db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(id, user.id)
  );
  if (!project) {
    return NextResponse.json({ error: 'Project not found or access denied.' }, { status: 404 });
  }

  const plot = toPlainRow(
    db.prepare('SELECT * FROM plot_information WHERE project_id = ?').get(id)
  );
  const requirements = toPlainRow(
    db.prepare('SELECT * FROM home_requirements WHERE project_id = ?').get(id)
  );
  const budget = toPlainRow(
    db.prepare('SELECT * FROM budgets WHERE project_id = ?').get(id)
  );
  const floorPlans = toPlainRows(
    db
      .prepare('SELECT * FROM floor_plans WHERE project_id = ? ORDER BY concept_index ASC, id ASC')
      .all(id)
  );
  const architecturalDesigns = toPlainRows(
    db.prepare('SELECT * FROM architectural_designs WHERE project_id = ? ORDER BY id ASC').all(id)
  );
  const greyStructure = toPlainRow(
    db.prepare('SELECT * FROM grey_structure_estimates WHERE project_id = ?').get(id)
  );
  const shoppingList = toPlainRows(
    db
      .prepare(`
        SELECT sl.*, fp.sku, fp.name, fp.category, fp.price_pkr_min, fp.price_pkr_max,
               fp.material, fp.dimensions, fp.product_url
        FROM shopping_lists sl
        JOIN furniture_products fp ON fp.id = sl.product_id
        WHERE sl.project_id = ?
        ORDER BY sl.created_at DESC
      `)
      .all(id)
  );
  const designVersions = toPlainRows(
    db
      .prepare('SELECT * FROM design_versions WHERE project_id = ? ORDER BY version_number DESC')
      .all(id)
  );
  const constructionEstimate = toPlainRow(
    db.prepare('SELECT * FROM construction_estimates WHERE project_id = ?').get(id)
  );
  const approvalChecklist = toPlainRow(
    db.prepare('SELECT * FROM approval_checklists WHERE project_id = ?').get(id)
  );
  const uploadedFiles = toPlainRows(
    db
      .prepare(
        'SELECT id, file_category, file_name, mime_type, size_bytes, created_at FROM uploaded_files WHERE project_id = ? ORDER BY created_at DESC'
      )
      .all(id)
  );
  const generatedReports = toPlainRows(
    db
      .prepare('SELECT * FROM generated_reports WHERE project_id = ? ORDER BY created_at DESC')
      .all(id)
  );

  return NextResponse.json({
    project,
    plot,
    requirements,
    budget,
    floorPlans,
    architecturalDesigns,
    greyStructure,
    shoppingList,
    designVersions,
    constructionEstimate,
    approvalChecklist,
    uploadedFiles,
    generatedReports,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const { id } = await context.params;
    const db = getDb();

    const project = toPlainRow(
      db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(id, user.id)
    );
    if (!project) {
      return NextResponse.json({ error: 'Project not found or access denied.' }, { status: 404 });
    }

    const body = await request.json();
    const now = new Date().toISOString();

    // 1. Update Plot & Live Map Geolocation
    if (body.section === 'plot') {
      const lat = Number(body.latitude ?? 31.4739);
      const lng = Number(body.longitude ?? 74.4485);
      const widthFt = Number(body.widthFt ?? 35);
      const lengthFt = Number(body.lengthFt ?? 65);
      const areaSqft = Math.round(widthFt * lengthFt);
      const distFantac = haversineDistanceKm(lat, lng, 31.4612, 74.4377);
      const distLda = haversineDistanceKm(lat, lng, 31.4697, 74.2728);

      db.prepare(`
        UPDATE plot_information
        SET address = ?, society_area = ?, plot_size_label = ?, width_ft = ?, length_ft = ?,
            total_area_sqft = ?, orientation = ?, road_facing = ?, is_corner_plot = ?,
            latitude = ?, longitude = ?, boundary_geojson = ?,
            distance_to_fantac_km = ?, distance_to_lda_km = ?, updated_at = ?
        WHERE project_id = ?
      `).run(
        body.address || `${body.societyArea}, Lahore`,
        body.societyArea || 'DHA Phase 6, Lahore',
        body.plotSizeLabel || '10 Marla',
        widthFt,
        lengthFt,
        areaSqft,
        body.orientation || 'North',
        body.roadFacing || '40 ft Residential Street',
        body.isCornerPlot ? 1 : 0,
        lat,
        lng,
        body.boundaryGeojson ?? null,
        distFantac,
        distLda,
        now,
        id
      );

      db.prepare(`
        UPDATE projects SET society_area = ?, plot_size_label = ?, total_area_sqft = ?, updated_at = ?
        WHERE id = ?
      `).run(body.societyArea || 'DHA Phase 6, Lahore', body.plotSizeLabel || '10 Marla', areaSqft, now, id);

      return NextResponse.json({ ok: true, distFantac, distLda });
    }

    // 2. Regenerate 3 Architectural Concepts for Selected Style
    if (body.section === 'regenerate_architecture') {
      const plot = toPlainRow(
        db.prepare('SELECT * FROM plot_information WHERE project_id = ?').get(id)
      );
      const reqs = toPlainRow(
        db.prepare('SELECT * FROM home_requirements WHERE project_id = ?').get(id)
      );
      const style = String(body.style || project.architectural_style || 'Modern');
      const concepts = generateThreeArchitecturalConcepts({
        widthFt: Number(plot?.width_ft ?? 35),
        lengthFt: Number(plot?.length_ft ?? 65),
        bedrooms: Number(reqs?.bedrooms ?? 4),
        style,
        includeBasement: Boolean(reqs?.basement),
        isCorner: Boolean(plot?.is_corner_plot),
      });

      db.prepare('DELETE FROM floor_plans WHERE project_id = ?').run(id);
      db.prepare('DELETE FROM architectural_designs WHERE project_id = ?').run(id);

      const insFp = db.prepare(`
        INSERT INTO floor_plans (id, project_id, concept_index, floor_level, layout_json, total_covered_sqft, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      const insAd = db.prepare(`
        INSERT INTO architectural_designs (id, project_id, style, concept_name, elevations_json, ventilation_lighting_json, solar_kw_recommended, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const c of concepts) {
        insAd.run(
          crypto.randomUUID(),
          id,
          c.style,
          c.conceptName,
          JSON.stringify(c.elevations),
          JSON.stringify({ philosophy: c.designPhilosophy, setbacksFt: c.setbacksFt }),
          c.solarKwRecommended,
          now
        );
        for (const fl of c.floors) {
          insFp.run(
            crypto.randomUUID(),
            id,
            c.conceptIndex,
            fl.level,
            JSON.stringify(fl.rooms),
            fl.coveredSqft,
            now
          );
        }
      }

      db.prepare('UPDATE projects SET architectural_style = ?, updated_at = ? WHERE id = ?').run(
        style,
        now,
        id
      );

      return NextResponse.json({ ok: true, concepts });
    }

    // 3. Add / Remove Fantac Item in Project Shopping List
    if (body.section === 'shopping_list_add') {
      db.prepare(`
        INSERT INTO shopping_lists (id, project_id, product_id, quantity, room_assigned, custom_finish_note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        id,
        String(body.productId),
        Number(body.quantity || 1),
        body.roomAssigned || 'Living / Master',
        body.customFinishNote || 'Standard Base Fabric (Rs. 1,000) / Marble (Rs. 1,500/sqft)',
        now
      );
      return NextResponse.json({ ok: true });
    }

    if (body.section === 'shopping_list_remove') {
      db.prepare('DELETE FROM shopping_lists WHERE id = ? AND project_id = ?').run(
        String(body.itemId),
        id
      );
      return NextResponse.json({ ok: true });
    }

    // 4. AI Natural Language Customization & Design Version Commit
    if (body.section === 'ai_customize') {
      const latestVer = toPlainRow(
        db
          .prepare(
            'SELECT * FROM design_versions WHERE project_id = ? ORDER BY version_number DESC LIMIT 1'
          )
          .get(id)
      );

      const baseSnap = latestVer?.snapshot_json
        ? CustomizationSnapshotSchema.parse(JSON.parse(String(latestVer.snapshot_json)))
        : CustomizationSnapshotSchema.parse({
            style: String(project.architectural_style || 'Modern'),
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
            estimatedTotalPkr: Number(project.total_budget_pkr || 28000000),
          });

      const nextVerNum = Number(latestVer?.version_number || 0) + 1;

      // Either direct 3D transform override or natural language AI command
      let nextSnapshot = baseSnap;
      let label = String(body.command || 'Manual 3D Studio Update');

      if (body.directSnapshot) {
        nextSnapshot = CustomizationSnapshotSchema.parse(body.directSnapshot);
      } else {
        const applied = applyNaturalLanguageCustomization(label, baseSnap);
        nextSnapshot = applied.nextSnapshot;
        label = `${label} → ${applied.aiSummary}`;
      }

      db.prepare(`
        INSERT INTO design_versions (
          id, project_id, version_number, change_command, snapshot_json,
          previous_cost_pkr, new_cost_pkr, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        crypto.randomUUID(),
        id,
        nextVerNum,
        label,
        JSON.stringify(nextSnapshot),
        baseSnap.estimatedTotalPkr,
        nextSnapshot.estimatedTotalPkr,
        now
      );

      db.prepare(
        'UPDATE projects SET architectural_style = ?, estimated_cost_pkr = ?, updated_at = ? WHERE id = ?'
      ).run(nextSnapshot.style, nextSnapshot.estimatedTotalPkr, now, id);

      emitRealtimeEvent('projects', 'update', { projectId: id });
      return NextResponse.json({
        ok: true,
        versionNumber: nextVerNum,
        snapshot: nextSnapshot,
        summary: label,
      });
    }

    // 5. Save 11-Category Cost Estimate & Overrides
    if (body.section === 'save_cost_estimate') {
      db.prepare(`
        INSERT INTO construction_estimates (
          id, project_id, categories_11_json, cashflow_schedule_json, total_pkr, cost_per_sqft_pkr, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(project_id) DO UPDATE SET
          categories_11_json = excluded.categories_11_json,
          total_pkr = excluded.total_pkr,
          cost_per_sqft_pkr = excluded.cost_per_sqft_pkr,
          updated_at = excluded.updated_at
      `).run(
        crypto.randomUUID(),
        id,
        JSON.stringify(body.categories || []),
        JSON.stringify(body.cashflow || []),
        Number(body.totalPkr || 0),
        Number(body.costPerSqftPkr || 0),
        now
      );
      return NextResponse.json({ ok: true });
    }

    // 6. Save LDA / Society Approval Checklist Progress
    if (body.section === 'save_approval_checklist') {
      db.prepare(`
        INSERT INTO approval_checklists (
          id, project_id, authority_code, completed_items_json, official_disclaimer_acknowledged, updated_at
        ) VALUES (?, ?, ?, ?, 1, ?)
        ON CONFLICT(project_id) DO UPDATE SET
          authority_code = excluded.authority_code,
          completed_items_json = excluded.completed_items_json,
          updated_at = excluded.updated_at
      `).run(
        crypto.randomUUID(),
        id,
        String(body.authorityCode || 'LDA'),
        JSON.stringify(body.completedItems || []),
        now
      );
      return NextResponse.json({ ok: true });
    }

    // 7. Log Generated PDF Dossier Record
    if (body.section === 'log_pdf_report') {
      const reportId = crypto.randomUUID();
      db.prepare(`
        INSERT INTO generated_reports (id, project_id, report_url, summary_json, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        reportId,
        id,
        body.fileName || `AI-Reality-Builder-Dossier-${id.slice(0, 8)}.pdf`,
        JSON.stringify(body.summary || {}),
        now
      );
      return NextResponse.json({ ok: true, reportId });
    }

    return NextResponse.json({ error: 'Unknown update section.' }, { status: 400 });
  } catch (err) {
    console.error('[PROJECT PATCH ERROR]', err);
    return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 });
  }
}
