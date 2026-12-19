import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import {
  VERIFIED_ARCHITECT_FIRMS,
  VERIFIED_FANTAC_PRODUCTS,
  VERIFIED_MATERIAL_RATES,
  VERIFIED_SOCIETY_BYLAWS,
  VERIFIED_VENDORS,
} from './seed-data';
import { emitRealtimeEvent } from './realtime';

const globalForDb = globalThis as unknown as {
  __arbSqliteDb?: DatabaseSync;
};

function getSqlitePath(): string {
  const custom = process.env.LOCAL_SQLITE_PATH;
  if (custom) {
    const customResolved = path.resolve(process.cwd(), custom);
    const customDir = path.dirname(customResolved);
    if (!fs.existsSync(customDir)) fs.mkdirSync(customDir, { recursive: true });
    return customResolved;
  }
  // On Vercel serverless filesystem, use writable os.tmpdir() (/tmp) when Supabase is not yet linked
  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), 'airealitybuilder.sqlite');
  }
  const resolved = path.resolve(process.cwd(), 'data', 'airealitybuilder.sqlite');
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return resolved;
}

export function getDb(): DatabaseSync {
  if (globalForDb.__arbSqliteDb) {
    return globalForDb.__arbSqliteDb;
  }

  const db = new DatabaseSync(getSqlitePath());
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  initializeSchemaAndSeed(db);
  globalForDb.__arbSqliteDb = db;
  return db;
}

function initializeSchemaAndSeed(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_profiles (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      city TEXT NOT NULL DEFAULT 'Lahore',
      area TEXT,
      default_currency TEXT NOT NULL DEFAULT 'PKR',
      company_name TEXT,
      bio TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visitor_leads (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      visitor_name TEXT,
      email TEXT,
      phone TEXT,
      source_page TEXT NOT NULL,
      action_type TEXT NOT NULL,
      plot_address TEXT,
      plot_size TEXT,
      latitude REAL,
      longitude REAL,
      budget_pkr INTEGER,
      selected_products_json TEXT DEFAULT '[]',
      quotation_notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vendors (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT 'Lahore',
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      email TEXT,
      sales_contact_name TEXT,
      whatsapp_number TEXT,
      whatsapp_admin_editable_flag INTEGER NOT NULL DEFAULT 1,
      instagram_url TEXT,
      website_url TEXT,
      payment_terms TEXT,
      pricing_notes TEXT,
      base_rates_json TEXT DEFAULT '{}',
      verified INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS furniture_products (
      id TEXT PRIMARY KEY,
      vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      room_tag TEXT NOT NULL,
      price_pkr_min INTEGER NOT NULL,
      price_pkr_max INTEGER NOT NULL,
      dimensions TEXT,
      material TEXT NOT NULL,
      product_url TEXT NOT NULL,
      availability_status TEXT NOT NULL,
      is_verified_real INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS architect_firms (
      id TEXT PRIMARY KEY,
      firm_name TEXT,
      firm_name_admin_editable INTEGER NOT NULL DEFAULT 0,
      contact_title TEXT NOT NULL,
      display_phone TEXT,
      whatsapp_number TEXT,
      is_primary_partner INTEGER NOT NULL DEFAULT 0,
      address TEXT,
      city TEXT NOT NULL DEFAULT 'Lahore',
      latitude REAL,
      longitude REAL,
      instagram_url TEXT,
      website_url TEXT,
      rate_per_sqft_pkr INTEGER,
      packages_json TEXT DEFAULT '[]',
      portfolio_note TEXT,
      unseeded_fields_json TEXT DEFAULT '[]',
      verified INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS material_rates (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      item_name TEXT NOT NULL,
      brand_or_grade TEXT NOT NULL,
      unit TEXT NOT NULL,
      rate_pkr_min REAL NOT NULL,
      rate_pkr_max REAL NOT NULL,
      rate_pkr_default REAL NOT NULL,
      city TEXT NOT NULL DEFAULT 'Lahore',
      price_date TEXT NOT NULL,
      source_note TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS society_bylaws (
      id TEXT PRIMARY KEY,
      authority_code TEXT NOT NULL,
      authority_name TEXT NOT NULL,
      plot_size_label TEXT NOT NULL,
      front_setback_ft REAL NOT NULL,
      rear_setback_ft REAL NOT NULL,
      side_setback_ft REAL NOT NULL,
      max_ground_coverage_pct REAL NOT NULL,
      max_height_ft REAL NOT NULL,
      max_floors TEXT NOT NULL,
      basement_allowed INTEGER NOT NULL DEFAULT 1,
      whatsapp_contact TEXT,
      checklist_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      city TEXT NOT NULL DEFAULT 'Lahore',
      society_area TEXT,
      plot_size_label TEXT NOT NULL DEFAULT '10 Marla',
      total_area_sqft REAL NOT NULL DEFAULT 2250,
      architectural_style TEXT NOT NULL DEFAULT 'Modern',
      budget_tier TEXT NOT NULL DEFAULT 'Premium',
      total_budget_pkr INTEGER NOT NULL DEFAULT 28000000,
      estimated_cost_pkr INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plot_information (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      address TEXT,
      city TEXT NOT NULL DEFAULT 'Lahore',
      society_area TEXT,
      plot_size_label TEXT NOT NULL,
      width_ft REAL NOT NULL,
      length_ft REAL NOT NULL,
      total_area_sqft REAL NOT NULL,
      orientation TEXT NOT NULL DEFAULT 'North',
      road_facing TEXT NOT NULL DEFAULT '40 ft Wide Road',
      is_corner_plot INTEGER NOT NULL DEFAULT 0,
      latitude REAL,
      longitude REAL,
      boundary_geojson TEXT,
      distance_to_fantac_km REAL,
      distance_to_lda_km REAL,
      survey_disclaimer_accepted INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS home_requirements (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      bedrooms INTEGER NOT NULL DEFAULT 4,
      bathrooms INTEGER NOT NULL DEFAULT 5,
      kitchens INTEGER NOT NULL DEFAULT 2,
      drawing_room INTEGER NOT NULL DEFAULT 1,
      dining_room INTEGER NOT NULL DEFAULT 1,
      tv_lounge INTEGER NOT NULL DEFAULT 1,
      garage_cars INTEGER NOT NULL DEFAULT 2,
      store_room INTEGER NOT NULL DEFAULT 1,
      servant_room INTEGER NOT NULL DEFAULT 1,
      laundry INTEGER NOT NULL DEFAULT 1,
      terrace INTEGER NOT NULL DEFAULT 1,
      balcony INTEGER NOT NULL DEFAULT 1,
      lawn INTEGER NOT NULL DEFAULT 1,
      home_office INTEGER NOT NULL DEFAULT 0,
      basement INTEGER NOT NULL DEFAULT 0,
      natural_language_notes TEXT,
      roman_urdu_input TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      tier TEXT NOT NULL DEFAULT 'Premium',
      total_budget_pkr INTEGER NOT NULL,
      grey_structure_pkr INTEGER NOT NULL,
      finishing_pkr INTEGER NOT NULL,
      interior_design_pkr INTEGER NOT NULL,
      furniture_pkr INTEGER NOT NULL,
      decoration_pkr INTEGER NOT NULL,
      landscaping_pkr INTEGER NOT NULL,
      price_reference_date TEXT NOT NULL,
      uncertainty_pct REAL NOT NULL DEFAULT 10,
      assumptions_note TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS floor_plans (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      concept_index INTEGER NOT NULL DEFAULT 1,
      floor_level TEXT NOT NULL,
      layout_json TEXT NOT NULL,
      total_covered_sqft REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS architectural_designs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      style TEXT NOT NULL,
      concept_name TEXT NOT NULL,
      elevations_json TEXT NOT NULL,
      ventilation_lighting_json TEXT NOT NULL,
      solar_kw_recommended REAL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS design_versions (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      change_command TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      previous_cost_pkr INTEGER NOT NULL,
      new_cost_pkr INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS grey_structure_estimates (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      structural_grid_json TEXT NOT NULL,
      material_quantities_json TEXT NOT NULL,
      total_grey_cost_pkr INTEGER NOT NULL,
      engineer_verification_required INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS interior_designs (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      room_name TEXT NOT NULL,
      palette_json TEXT NOT NULL,
      fixtures_json TEXT NOT NULL,
      selected_product_ids TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS shopping_lists (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL REFERENCES furniture_products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL DEFAULT 1,
      room_assigned TEXT,
      custom_finish_note TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS construction_estimates (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      categories_11_json TEXT NOT NULL,
      cashflow_schedule_json TEXT NOT NULL,
      total_pkr INTEGER NOT NULL,
      cost_per_sqft_pkr REAL NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS approval_checklists (
      id TEXT PRIMARY KEY,
      project_id TEXT UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      authority_code TEXT NOT NULL DEFAULT 'LDA',
      completed_items_json TEXT NOT NULL DEFAULT '[]',
      official_disclaimer_acknowledged INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS generated_reports (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      report_url TEXT,
      summary_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      file_category TEXT NOT NULL,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const now = new Date().toISOString();

  // Seed Verified Vendors (Fantac Furniture)
  const vendorCount = (
    db.prepare('SELECT COUNT(*) as c FROM vendors').get() as { c: number }
  ).c;
  if (vendorCount === 0) {
    const insertVendor = db.prepare(`
      INSERT INTO vendors (
        id, slug, name, category, address, city, latitude, longitude,
        email, sales_contact_name, whatsapp_number, whatsapp_admin_editable_flag,
        instagram_url, website_url, payment_terms, pricing_notes, base_rates_json, verified, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const v of VERIFIED_VENDORS) {
      insertVendor.run(
        v.id, v.slug, v.name, v.category, v.address, v.city, v.latitude, v.longitude,
        v.email, v.sales_contact_name, v.whatsapp_number, v.whatsapp_admin_editable_flag,
        v.instagram_url, v.website_url, v.payment_terms, v.pricing_notes, v.base_rates_json, v.verified, now
      );
    }
  }

  // Seed Verified Fantac Furniture 68-item PKR Catalog
  const productCount = (
    db.prepare('SELECT COUNT(*) as c FROM furniture_products').get() as { c: number }
  ).c;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO furniture_products (
        id, vendor_id, sku, name, category, room_tag, price_pkr_min, price_pkr_max,
        dimensions, material, product_url, availability_status, is_verified_real, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of VERIFIED_FANTAC_PRODUCTS) {
      insertProduct.run(
        p.id, p.vendor_id, p.sku, p.name, p.category, p.room_tag, p.price_pkr_min, p.price_pkr_max,
        p.dimensions, p.material, p.product_url, p.availability_status, p.is_verified_real, now, now
      );
    }
  }

  // Seed Verified Architect Firms & Primary Partner (03054507020)
  const archCount = (
    db.prepare('SELECT COUNT(*) as c FROM architect_firms').get() as { c: number }
  ).c;
  if (archCount === 0) {
    const insertArch = db.prepare(`
      INSERT INTO architect_firms (
        id, firm_name, firm_name_admin_editable, contact_title, display_phone, whatsapp_number,
        is_primary_partner, address, city, latitude, longitude, instagram_url, website_url,
        rate_per_sqft_pkr, packages_json, portfolio_note, unseeded_fields_json, verified, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of VERIFIED_ARCHITECT_FIRMS) {
      insertArch.run(
        a.id, a.firm_name, a.firm_name_admin_editable, a.contact_title, a.display_phone, a.whatsapp_number,
        a.is_primary_partner, a.address, a.city, a.latitude, a.longitude, a.instagram_url, a.website_url,
        a.rate_per_sqft_pkr, a.packages_json, a.portfolio_note, a.unseeded_fields_json, a.verified, now
      );
    }
  }

  // Seed Verified Lahore Material Rates (Dec 2026)
  const rateCount = (
    db.prepare('SELECT COUNT(*) as c FROM material_rates').get() as { c: number }
  ).c;
  if (rateCount === 0) {
    const insertRate = db.prepare(`
      INSERT INTO material_rates (
        id, category, item_name, brand_or_grade, unit, rate_pkr_min, rate_pkr_max,
        rate_pkr_default, city, price_date, source_note, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of VERIFIED_MATERIAL_RATES) {
      insertRate.run(
        r.id, r.category, r.item_name, r.brand_or_grade, r.unit, r.rate_pkr_min, r.rate_pkr_max,
        r.rate_pkr_default, r.city, r.price_date, r.source_note, now
      );
    }
  }

  // Seed Verified Society Bylaws (LDA, DHA Lahore, Bahria Town)
  const bylawCount = (
    db.prepare('SELECT COUNT(*) as c FROM society_bylaws').get() as { c: number }
  ).c;
  if (bylawCount === 0) {
    const insertBylaw = db.prepare(`
      INSERT INTO society_bylaws (
        id, authority_code, authority_name, plot_size_label, front_setback_ft, rear_setback_ft,
        side_setback_ft, max_ground_coverage_pct, max_height_ft, max_floors, basement_allowed,
        whatsapp_contact, checklist_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const b of VERIFIED_SOCIETY_BYLAWS) {
      insertBylaw.run(
        b.id, b.authority_code, b.authority_name, b.plot_size_label, b.front_setback_ft, b.rear_setback_ft,
        b.side_setback_ft, b.max_ground_coverage_pct, b.max_height_ft, b.max_floors, b.basement_allowed,
        b.whatsapp_contact, b.checklist_json, now
      );
    }
  }
}

// ============================================================================
// TYPED REPOSITORY QUERIES (100% REAL DATABASE — ZERO MOCK ARRAYS)
// Note: node:sqlite returns null-prototype objects; normalize to plain JS objects
// so Next.js 15 / React 19 Server -> Client Component serialization succeeds cleanly.
// ============================================================================

export function toPlainRow<T = Record<string, unknown>>(row: unknown): T | undefined {
  if (!row || typeof row !== 'object') return undefined;
  return { ...(row as Record<string, unknown>) } as T;
}

export function toPlainRows<T = Record<string, unknown>>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
}

export function getFantacVendor() {
  const db = getDb();
  return toPlainRow(
    db.prepare('SELECT * FROM vendors WHERE slug = ?').get('fantac-furniture')
  );
}

export function getAllProducts(filters?: {
  category?: string;
  search?: string;
  maxPrice?: number;
  limit?: number;
}) {
  const db = getDb();
  let sql = `
    SELECT p.*, v.name as vendor_name, v.sales_contact_name, v.whatsapp_number as vendor_whatsapp,
           v.whatsapp_admin_editable_flag, v.instagram_url as vendor_instagram, v.address as vendor_address,
           v.payment_terms
    FROM furniture_products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE 1=1
  `;
  const params: Array<string | number> = [];

  if (filters?.category && filters.category !== 'All') {
    sql += ' AND p.category = ?';
    params.push(filters.category);
  }
  if (filters?.search) {
    sql += ' AND (LOWER(p.name) LIKE ? OR LOWER(p.room_tag) LIKE ? OR LOWER(p.category) LIKE ?)';
    const q = `%${filters.search.toLowerCase()}%`;
    params.push(q, q, q);
  }
  if (filters?.maxPrice && filters.maxPrice > 0) {
    sql += ' AND p.price_pkr_min <= ?';
    params.push(filters.maxPrice);
  }

  sql += ' ORDER BY p.category ASC, p.price_pkr_min ASC';

  if (filters?.limit && filters.limit > 0) {
    sql += ' LIMIT ?';
    params.push(filters.limit);
  }

  return toPlainRows(db.prepare(sql).all(...params));
}

export function getArchitectFirms() {
  const db = getDb();
  return toPlainRows(
    db.prepare('SELECT * FROM architect_firms ORDER BY is_primary_partner DESC, id ASC').all()
  );
}

export function getMaterialRates() {
  const db = getDb();
  return toPlainRows(
    db.prepare('SELECT * FROM material_rates ORDER BY category ASC, item_name ASC').all()
  );
}

export function getSocietyBylaws() {
  const db = getDb();
  return toPlainRows(
    db.prepare('SELECT * FROM society_bylaws ORDER BY authority_code ASC').all()
  );
}

export function recordVisitorLead(input: {
  user_id?: string | null;
  visitor_name?: string | null;
  email?: string | null;
  phone?: string | null;
  source_page: string;
  action_type: string;
  plot_address?: string | null;
  plot_size?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  budget_pkr?: number | null;
  quotation_notes?: string | null;
}) {
  const db = getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO visitor_leads (
      id, user_id, visitor_name, email, phone, source_page, action_type,
      plot_address, plot_size, latitude, longitude, budget_pkr, quotation_notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.user_id ?? null,
    input.visitor_name ?? null,
    input.email ?? null,
    input.phone ?? null,
    input.source_page,
    input.action_type,
    input.plot_address ?? null,
    input.plot_size ?? null,
    input.latitude ?? null,
    input.longitude ?? null,
    input.budget_pkr ?? null,
    input.quotation_notes ?? null,
    now
  );
  emitRealtimeEvent('leads', 'insert', { id, action_type: input.action_type });
  return id;
}

export function getUserProjects(userId: string) {
  const db = getDb();
  return toPlainRows(
    db
      .prepare(`
        SELECT p.*, pl.address, pl.width_ft, pl.length_ft, pl.orientation, pl.latitude, pl.longitude,
               hr.bedrooms, hr.bathrooms, hr.roman_urdu_input
        FROM projects p
        LEFT JOIN plot_information pl ON pl.project_id = p.id
        LEFT JOIN home_requirements hr ON hr.project_id = p.id
        WHERE p.user_id = ?
        ORDER BY p.updated_at DESC
      `)
      .all(userId)
  );
}

export function getDatabaseHealthSummary() {
  const db = getDb();
  const products = (db.prepare('SELECT COUNT(*) as c FROM furniture_products').get() as { c: number }).c;
  const vendors = (db.prepare('SELECT COUNT(*) as c FROM vendors').get() as { c: number }).c;
  const architects = (db.prepare('SELECT COUNT(*) as c FROM architect_firms').get() as { c: number }).c;
  const rates = (db.prepare('SELECT COUNT(*) as c FROM material_rates').get() as { c: number }).c;
  const bylaws = (db.prepare('SELECT COUNT(*) as c FROM society_bylaws').get() as { c: number }).c;
  const users = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  const projects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const leads = (db.prepare('SELECT COUNT(*) as c FROM visitor_leads').get() as { c: number }).c;

  const engine = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? 'Supabase Realtime PostgreSQL'
    : 'SQLite WAL Relational Engine + SSE Realtime (Supabase Migration Ready)';

  return {
    engine,
    counts: { products, vendors, architects, rates, bylaws, users, projects, leads },
  };
}
