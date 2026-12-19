-- ==============================================================================
-- AI REALITY BUILDER — PRODUCTION POSTGRESQL / SUPABASE REALTIME SCHEMA
-- Target Market: Pakistan (Lahore) | Primary Currency: PKR
-- Domain: https://airealitybuilder.com
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS & PROFILES
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  city TEXT NOT NULL DEFAULT 'Lahore',
  area TEXT,
  default_currency TEXT NOT NULL DEFAULT 'PKR',
  company_name TEXT,
  bio TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. REAL-TIME VISITOR & USER LEAD CAPTURE
CREATE TABLE IF NOT EXISTS visitor_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  visitor_name TEXT,
  email TEXT,
  phone TEXT,
  source_page TEXT NOT NULL,
  action_type TEXT NOT NULL,
  plot_address TEXT,
  plot_size TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  budget_pkr BIGINT,
  selected_products_json JSONB DEFAULT '[]'::jsonb,
  quotation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. VERIFIED VENDORS & FURNITURE PRODUCTS (FANTAC FURNITURE)
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Lahore',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  email TEXT,
  sales_contact_name TEXT,
  -- NULL until seeded by Admin; flagged as admin-editable real-time field (never fabricated)
  whatsapp_number TEXT,
  whatsapp_admin_editable_flag BOOLEAN NOT NULL DEFAULT TRUE,
  instagram_url TEXT,
  website_url TEXT,
  payment_terms TEXT,
  pricing_notes TEXT,
  base_rates_json JSONB DEFAULT '{}'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS furniture_products (
  id TEXT PRIMARY KEY,
  vendor_id TEXT NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  room_tag TEXT NOT NULL,
  price_pkr_min BIGINT NOT NULL,
  price_pkr_max BIGINT NOT NULL,
  dimensions TEXT,
  material TEXT NOT NULL,
  product_url TEXT NOT NULL,
  availability_status TEXT NOT NULL DEFAULT 'Verified Catalog — Order via Fantac Showroom',
  is_verified_real BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. VERIFIED ARCHITECT FIRMS & PRIMARY PARTNER (03054507020)
CREATE TABLE IF NOT EXISTS architect_firms (
  id TEXT PRIMARY KEY,
  firm_name TEXT,
  firm_name_admin_editable BOOLEAN NOT NULL DEFAULT FALSE,
  contact_title TEXT NOT NULL,
  display_phone TEXT,
  whatsapp_number TEXT,
  is_primary_partner BOOLEAN NOT NULL DEFAULT FALSE,
  address TEXT,
  city TEXT NOT NULL DEFAULT 'Lahore',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  instagram_url TEXT,
  website_url TEXT,
  rate_per_sqft_pkr INTEGER,
  packages_json JSONB DEFAULT '[]'::jsonb,
  portfolio_note TEXT,
  unseeded_fields_json JSONB DEFAULT '[]'::jsonb,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. LIVE MATERIAL & CONSTRUCTION RATES (PKR — ADMIN CMS EDITABLE)
CREATE TABLE IF NOT EXISTS material_rates (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  item_name TEXT NOT NULL,
  brand_or_grade TEXT NOT NULL,
  unit TEXT NOT NULL,
  rate_pkr_min NUMERIC NOT NULL,
  rate_pkr_max NUMERIC NOT NULL,
  rate_pkr_default NUMERIC NOT NULL,
  city TEXT NOT NULL DEFAULT 'Lahore',
  price_date DATE NOT NULL,
  source_note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. SOCIETY BYLAWS & LDA APPROVAL PRESETS (03234424138)
CREATE TABLE IF NOT EXISTS society_bylaws (
  id TEXT PRIMARY KEY,
  authority_code TEXT NOT NULL,
  authority_name TEXT NOT NULL,
  plot_size_label TEXT NOT NULL,
  front_setback_ft NUMERIC NOT NULL,
  rear_setback_ft NUMERIC NOT NULL,
  side_setback_ft NUMERIC NOT NULL,
  max_ground_coverage_pct NUMERIC NOT NULL,
  max_height_ft NUMERIC NOT NULL,
  max_floors TEXT NOT NULL,
  basement_allowed BOOLEAN NOT NULL DEFAULT TRUE,
  whatsapp_contact TEXT,
  checklist_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. PROJECTS & ALL 14 ARCHITECTURAL / ENGINEERING / REPORT RELATIONS
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  city TEXT NOT NULL DEFAULT 'Lahore',
  society_area TEXT,
  plot_size_label TEXT NOT NULL DEFAULT '10 Marla',
  total_area_sqft NUMERIC NOT NULL DEFAULT 2250,
  architectural_style TEXT NOT NULL DEFAULT 'Modern',
  budget_tier TEXT NOT NULL DEFAULT 'Premium',
  total_budget_pkr BIGINT NOT NULL DEFAULT 28000000,
  estimated_cost_pkr BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plot_information (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  address TEXT,
  city TEXT NOT NULL DEFAULT 'Lahore',
  society_area TEXT,
  plot_size_label TEXT NOT NULL,
  width_ft NUMERIC NOT NULL,
  length_ft NUMERIC NOT NULL,
  total_area_sqft NUMERIC NOT NULL,
  orientation TEXT NOT NULL DEFAULT 'North',
  road_facing TEXT NOT NULL DEFAULT '40 ft Wide Carpeted Road',
  is_corner_plot BOOLEAN NOT NULL DEFAULT FALSE,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  boundary_geojson JSONB,
  distance_to_fantac_km NUMERIC,
  distance_to_lda_km NUMERIC,
  survey_disclaimer_accepted BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS home_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  bedrooms INTEGER NOT NULL DEFAULT 4,
  bathrooms INTEGER NOT NULL DEFAULT 5,
  kitchens INTEGER NOT NULL DEFAULT 2,
  drawing_room BOOLEAN NOT NULL DEFAULT TRUE,
  dining_room BOOLEAN NOT NULL DEFAULT TRUE,
  tv_lounge BOOLEAN NOT NULL DEFAULT TRUE,
  garage_cars INTEGER NOT NULL DEFAULT 2,
  store_room BOOLEAN NOT NULL DEFAULT TRUE,
  servant_room BOOLEAN NOT NULL DEFAULT TRUE,
  laundry BOOLEAN NOT NULL DEFAULT TRUE,
  terrace BOOLEAN NOT NULL DEFAULT TRUE,
  balcony BOOLEAN NOT NULL DEFAULT TRUE,
  lawn BOOLEAN NOT NULL DEFAULT TRUE,
  home_office BOOLEAN NOT NULL DEFAULT FALSE,
  basement BOOLEAN NOT NULL DEFAULT FALSE,
  natural_language_notes TEXT,
  roman_urdu_input TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'Premium',
  total_budget_pkr BIGINT NOT NULL,
  grey_structure_pkr BIGINT NOT NULL,
  finishing_pkr BIGINT NOT NULL,
  interior_design_pkr BIGINT NOT NULL,
  furniture_pkr BIGINT NOT NULL,
  decoration_pkr BIGINT NOT NULL,
  landscaping_pkr BIGINT NOT NULL,
  price_reference_date DATE NOT NULL DEFAULT CURRENT_DATE,
  uncertainty_pct NUMERIC NOT NULL DEFAULT 10,
  assumptions_note TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS floor_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  concept_index INTEGER NOT NULL DEFAULT 1,
  floor_level TEXT NOT NULL,
  layout_json JSONB NOT NULL,
  total_covered_sqft NUMERIC NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS architectural_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  style TEXT NOT NULL,
  concept_name TEXT NOT NULL,
  elevations_json JSONB NOT NULL,
  ventilation_lighting_json JSONB NOT NULL,
  solar_kw_recommended NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS design_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  change_command TEXT NOT NULL,
  snapshot_json JSONB NOT NULL,
  previous_cost_pkr BIGINT NOT NULL,
  new_cost_pkr BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS grey_structure_estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  structural_grid_json JSONB NOT NULL,
  material_quantities_json JSONB NOT NULL,
  total_grey_cost_pkr BIGINT NOT NULL,
  engineer_verification_required BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interior_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  room_name TEXT NOT NULL,
  palette_json JSONB NOT NULL,
  fixtures_json JSONB NOT NULL,
  selected_product_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS shopping_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES furniture_products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  room_assigned TEXT,
  custom_finish_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS construction_estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  categories_11_json JSONB NOT NULL,
  cashflow_schedule_json JSONB NOT NULL,
  total_pkr BIGINT NOT NULL,
  cost_per_sqft_pkr NUMERIC NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS approval_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID UNIQUE NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  authority_code TEXT NOT NULL DEFAULT 'LDA',
  completed_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  official_disclaimer_acknowledged BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS generated_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  report_url TEXT,
  summary_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uploaded_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_category TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ROW LEVEL SECURITY (Users can only access their own private projects)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE plot_information ENABLE ROW LEVEL SECURITY;
ALTER TABLE home_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Enable Supabase Realtime publications for live CMS & project sync
-- ALTER PUBLICATION supabase_realtime ADD TABLE vendors, furniture_products, architect_firms, material_rates, visitor_leads, projects;
