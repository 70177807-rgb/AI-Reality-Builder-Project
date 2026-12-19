export interface SeedVendor {
  id: string;
  slug: string;
  name: string;
  category: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  email: string;
  sales_contact_name: string;
  whatsapp_number: string | null; // Null when unseeded -> flagged as Admin-Editable Real-Time Field
  whatsapp_admin_editable_flag: number;
  instagram_url: string;
  website_url: string;
  payment_terms: string;
  pricing_notes: string;
  base_rates_json: string;
  verified: number;
}

export interface SeedProduct {
  id: string;
  vendor_id: string;
  sku: string;
  name: string;
  category: string;
  room_tag: string;
  price_pkr_min: number;
  price_pkr_max: number;
  dimensions: string;
  material: string;
  product_url: string;
  availability_status: string;
  is_verified_real: number;
}

export interface SeedArchitect {
  id: string;
  firm_name: string | null;
  firm_name_admin_editable: number;
  contact_title: string;
  display_phone: string | null;
  whatsapp_number: string | null;
  is_primary_partner: number;
  address: string | null;
  city: string;
  latitude: number;
  longitude: number;
  instagram_url: string | null;
  website_url: string | null;
  rate_per_sqft_pkr: number | null;
  packages_json: string;
  portfolio_note: string;
  unseeded_fields_json: string;
  verified: number;
}

export interface SeedMaterialRate {
  id: string;
  category: string;
  item_name: string;
  brand_or_grade: string;
  unit: string;
  rate_pkr_min: number;
  rate_pkr_max: number;
  rate_pkr_default: number;
  city: string;
  price_date: string;
  source_note: string;
}

export interface SeedBylaw {
  id: string;
  authority_code: string;
  authority_name: string;
  plot_size_label: string;
  front_setback_ft: number;
  rear_setback_ft: number;
  side_setback_ft: number;
  max_ground_coverage_pct: number;
  max_height_ft: number;
  max_floors: string;
  basement_allowed: number;
  whatsapp_contact: string;
  checklist_json: string;
}

export const FANTAC_INSTAGRAM_URL = 'https://www.instagram.com/w.fantacofficial/';

export const VERIFIED_VENDORS: SeedVendor[] = [
  {
    id: 'vendor-fantac-lahore',
    slug: 'fantac-furniture',
    name: 'Fantac Furniture',
    category: 'Luxury Residential & Commercial Furniture & Wall Treatments',
    address: 'Bedian Road, Near Phase 6, DHA, Lahore Cantt.',
    city: 'Lahore',
    latitude: 31.4612,
    longitude: 74.4377,
    email: 'pkfantac@gmail.com',
    sales_contact_name: 'Miss Sumbal',
    whatsapp_number: null, // Strictly null until Admin enters Miss Sumbal's live WhatsApp in Admin CMS
    whatsapp_admin_editable_flag: 1,
    instagram_url: FANTAC_INSTAGRAM_URL,
    website_url: 'https://www.fantacpk.com',
    payment_terms: '70% advance, 25% upon structure completion, balance before delivery.',
    pricing_notes:
      'Excludes glass tops, mattresses, and bed wall fabric/manufacturing unless quoted. 1 cushion/seat included. Freight/delivery payable by client. Base rates: Fabric Rs. 1,000, Marble Rs. 1,500/sqft.',
    base_rates_json: JSON.stringify({
      fabric_base_pkr_per_unit: 1000,
      marble_base_pkr_per_sqft: 1500,
      advance_pct: 70,
      structure_completion_pct: 25,
      before_delivery_pct: 5,
    }),
    verified: 1,
  },
];

const rawFantacCatalog: Array<{
  sku: string;
  name: string;
  category: string;
  room_tag: string;
  min: number;
  max: number;
  dimensions: string;
  material: string;
}> = [
  // 1. Bedsets (8 items)
  { sku: 'FNT-BED-001', name: 'Basement Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 650000, max: 650000, dimensions: 'King Size Frame + Side Tables (Mattress excluded per terms)', material: 'Solid Seasoned Wood & Upholstery (Base Fabric Rs. 1,000)' },
  { sku: 'FNT-BED-002', name: 'FF Front Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 650000, max: 650000, dimensions: 'King Size Frame + Side Tables (Mattress excluded per terms)', material: 'Solid Seasoned Wood & Premium Veneer' },
  { sku: 'FNT-BED-003', name: 'FF Back Left Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 575000, max: 575000, dimensions: 'Queen/King Frame + Side Tables (Mattress excluded per terms)', material: 'Hardwood Structure & Custom Fabric Headboard' },
  { sku: 'FNT-BED-004', name: 'FF Back Right Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 625000, max: 625000, dimensions: 'King Size Frame + Side Tables (Mattress excluded per terms)', material: 'Hardwood Structure & Tufted Upholstery' },
  { sku: 'FNT-BED-005', name: 'Master Bedroom Bedset', category: 'Bedsets', room_tag: 'Master Bedroom', min: 770000, max: 770000, dimensions: 'Signature Master King Suite + Pair Nightstands', material: 'Solid Wood, Brass Accents & Luxury Upholstery' },
  { sku: 'FNT-BED-006', name: 'Bedroom 2 Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 675000, max: 675000, dimensions: 'King Size Frame + Side Tables (Mattress excluded per terms)', material: 'Seasoned Hardwood & Custom Fabric Finish' },
  { sku: 'FNT-BED-007', name: 'FF Master Bedset', category: 'Bedsets', room_tag: 'Master Bedroom', min: 675000, max: 675000, dimensions: 'First Floor Master King Bed + Pair Nightstands', material: 'Seasoned Hardwood & Velvet/Bouclé Base Fabric' },
  { sku: 'FNT-BED-008', name: 'FF Bed 2 Bedset', category: 'Bedsets', room_tag: 'Bedroom', min: 650000, max: 650000, dimensions: 'King Size Frame + Side Tables (Mattress excluded per terms)', material: 'Seasoned Hardwood & Custom Upholstery' },

  // 2. Sofas & Living Seating (12 items)
  { sku: 'FNT-SOF-001', name: 'Living Room L-Shape Curve Sofa', category: 'Sofas & Living Seating', room_tag: 'TV Lounge / Living', min: 875000, max: 875000, dimensions: 'Architectural Curved L-Sectional (1 cushion/seat included)', material: 'Kiln-Dried Frame, High-Density Foam & Base Fabric (Rs. 1,000)' },
  { sku: 'FNT-SOF-002', name: 'Living Curve Sofa', category: 'Sofas & Living Seating', room_tag: 'TV Lounge / Living', min: 475000, max: 475000, dimensions: 'Curved Living Lounge Profile (1 cushion/seat included)', material: 'Solid Wood Frame & Textured Upholstery' },
  { sku: 'FNT-SOF-003', name: 'FF Living Curve Sofa', category: 'Sofas & Living Seating', room_tag: 'First Floor Lounge', min: 250000, max: 250000, dimensions: 'Compact First Floor Curved Sofa (1 cushion/seat included)', material: 'Solid Wood Frame & Custom Upholstery' },
  { sku: 'FNT-SOF-004', name: 'Curve Sofa & Table', category: 'Sofas & Living Seating', room_tag: 'TV Lounge / Living', min: 340000, max: 340000, dimensions: 'Curved Sofa + Companion Table (Glass top excluded unless quoted)', material: 'Hardwood Frame, Upholstery & Wood/Marble Accent' },
  { sku: 'FNT-SOF-005', name: 'Drawing Room 3-Seater', category: 'Sofas & Living Seating', room_tag: 'Drawing Room', min: 360000, max: 360000, dimensions: '3-Seater Formal Sofa (1 cushion/seat included)', material: 'Seasoned Wood Frame & Formal Upholstery' },
  { sku: 'FNT-SOF-006', name: '3+1+1 Sofa Set', category: 'Sofas & Living Seating', room_tag: 'Drawing Room', min: 550000, max: 550000, dimensions: '5-Seat Formal Ensemble (3-Seater + Two Singles)', material: 'Seasoned Wood, Brass Detailing & Base Fabric' },
  { sku: 'FNT-SOF-007', name: 'VIP Drawing Room 4+3+3+2 Sofa Set', category: 'Sofas & Living Seating', room_tag: 'Drawing Room', min: 680000, max: 680000, dimensions: '12-Seat Grand VIP Formal Suite (4+3+3+2)', material: 'Master Crafted Hardwood & Luxury Formal Fabric' },
  { sku: 'FNT-SOF-008', name: 'Mini Drawing Room 2+1', category: 'Sofas & Living Seating', room_tag: 'Drawing Room', min: 420000, max: 420000, dimensions: '2-Seater + 1 Accent Lounge Chair', material: 'Hardwood Frame & Tailored Fabric' },
  { sku: 'FNT-SOF-009', name: 'Theatre Sofa 3pcs', category: 'Sofas & Living Seating', room_tag: 'Basement / Media Room', min: 900000, max: 900000, dimensions: '3-Piece Home Cinema / Theatre Lounge Seating', material: 'Deep Plush Cushioning & Reinforced Lounge Frame' },
  { sku: 'FNT-SOF-010', name: 'Back Sofa', category: 'Sofas & Living Seating', room_tag: 'TV Lounge / Living', min: 300000, max: 300000, dimensions: 'Standard Rear Lounge Sofa (1 cushion/seat included)', material: 'Solid Wood Frame & Custom Upholstery' },
  { sku: 'FNT-SOF-011', name: '3+3 Seater Sofa', category: 'Sofas & Living Seating', room_tag: 'TV Lounge / Living', min: 320000, max: 320000, dimensions: 'Twin 3-Seater Facing Pair (6 Seats Total)', material: 'Hardwood Frame & Family Lounge Fabric' },
  { sku: 'FNT-SOF-012', name: '3-Seater Office Sofa', category: 'Sofas & Living Seating', room_tag: 'Home Office', min: 175000, max: 175000, dimensions: 'Executive 3-Seater Office Sofa', material: 'Structured Hardwood & Executive Leatherette/Fabric' },

  // 3. Settees, Chairs & Ottomans (7 items)
  { sku: 'FNT-CHR-001', name: 'Settee', category: 'Settees, Chairs & Ottomans', room_tag: 'Bedroom / Lobby', min: 150000, max: 175000, dimensions: 'Bedroom Foot / Foyer Accent Settee', material: 'Solid Wood Legs & Tailored Upholstery' },
  { sku: 'FNT-CHR-002', name: 'Ottoman Settee', category: 'Settees, Chairs & Ottomans', room_tag: 'Bedroom / Dressing', min: 140000, max: 175000, dimensions: 'Bench Ottoman Settee', material: 'Tufted Cushioning & Solid Hardwood Base' },
  { sku: 'FNT-CHR-003', name: '2 Chairs with Coffee Table', category: 'Settees, Chairs & Ottomans', room_tag: 'Bedroom / Balcony', min: 155000, max: 325000, dimensions: 'Pair of Accent Lounge Chairs + Coffee Table', material: 'Seasoned Wood, Custom Upholstery & Wood/Marble Top' },
  { sku: 'FNT-CHR-004', name: 'Chair with Foot Stool', category: 'Settees, Chairs & Ottomans', room_tag: 'Master Bedroom / Study', min: 140000, max: 140000, dimensions: 'Lounge Reading Chair + Companion Foot Stool', material: 'Ergonomic Timber Frame & Soft Upholstery' },
  { sku: 'FNT-CHR-005', name: 'Bar Table', category: 'Settees, Chairs & Ottomans', room_tag: 'Kitchen / Basement', min: 250000, max: 250000, dimensions: 'High Counter Bar Table', material: 'Hardwood / Metal Structure & Veneer/Marble Surface' },
  { sku: 'FNT-CHR-006', name: '3 Bar Chairs', category: 'Settees, Chairs & Ottomans', room_tag: 'Kitchen / Island', min: 90000, max: 90000, dimensions: 'Set of 3 Counter / Bar Stools', material: 'Solid Frame, Footrest & Upholstered Seat' },
  { sku: 'FNT-CHR-007', name: '4 Chairs & 2 Coffee Tables', category: 'Settees, Chairs & Ottomans', room_tag: 'Lobby / Sitting Area', min: 520000, max: 520000, dimensions: '4 Statement Accent Chairs + 2 Companion Tables', material: 'Premium Timber, Custom Fabric & Stone/Wood Tops' },

  // 4. Tables, Consoles & LCD/Media Racks (12 items)
  { sku: 'FNT-TBL-001', name: 'Dining Table + 8 Chairs', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Dining Room', min: 1450000, max: 1450000, dimensions: '8-Person Formal Dining Table + 8 Upholstered Chairs', material: 'Solid Wood / Marble Base Rate Rs. 1,500/sqft (Glass excluded)' },
  { sku: 'FNT-TBL-002', name: 'Dining Table + 14 Chairs', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Dining Room', min: 1790000, max: 1790000, dimensions: '14-Person Grand Banquet Table + 14 Dining Chairs', material: 'Architectural Hardwood, Brass Inlay & Upholstered Seating' },
  { sku: 'FNT-TBL-003', name: 'Buffet Table', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Dining Room', min: 425000, max: 425000, dimensions: 'Formal Dining Sideboard / Buffet Credenza', material: 'Veneered Hardwood, Soft-Close Storage & Metal Hardware' },
  { sku: 'FNT-TBL-004', name: 'Console', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Hallway / Entrance', min: 225000, max: 225000, dimensions: 'Signature Accent Console Table', material: 'Seasoned Wood / Brushed Metal & Stone/Veneer Top' },
  { sku: 'FNT-TBL-005', name: 'Lobby Console', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Entrance Lobby', min: 450000, max: 450000, dimensions: 'Grand Entrance Foyer Statement Console', material: 'Sculpted Wood, Marble Surface & Metallic Trim' },
  { sku: 'FNT-TBL-006', name: 'FF Lobby Console & Mirror Frames', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'First Floor Lobby', min: 450000, max: 450000, dimensions: 'First Floor Console + Architectural Mirror Frames (Glass excluded)', material: 'Hand-Finished Wood & Brushed Brass Frame Detailing' },
  { sku: 'FNT-TBL-007', name: 'Center Table Set', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Drawing Room / Living', min: 225000, max: 325000, dimensions: 'Formal Center Coffee Table Ensemble', material: 'Hardwood / Marble Base Rate Rs. 1,500/sqft (Glass excluded)' },
  { sku: 'FNT-TBL-008', name: 'Coffee Table', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Bedroom / Lounge', min: 30000, max: 30000, dimensions: 'Compact Companion Coffee Table', material: 'Seasoned Timber & Veneer Finish' },
  { sku: 'FNT-TBL-009', name: 'End Table', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Drawing Room / Living', min: 30000, max: 40000, dimensions: 'Sofa Side End Table', material: 'Solid Wood & Lacquer / Veneer Finish' },
  { sku: 'FNT-TBL-010', name: 'LCD Rack', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'TV Lounge / Living', min: 170000, max: 530000, dimensions: 'Custom Width Media Console / LCD Unit', material: 'Fluted Timber Panels, Veneer & Concealed Cable Joinery' },
  { sku: 'FNT-TBL-011', name: 'Media Rack & Wall Mounted Mirror', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'TV Lounge / Bedroom', min: 320000, max: 320000, dimensions: 'Integrated Media Console + Wall Mirror Frame Assembly', material: 'Engineered Hardwood Veneer & Metallic Trim' },
  { sku: 'FNT-TBL-012', name: 'Décor Rack', category: 'Tables, Consoles & LCD/Media Racks', room_tag: 'Living / Study', min: 150000, max: 150000, dimensions: 'Open Architectural Display & Décor Shelving Unit', material: 'Hardwood Shelves & Matte Structural Frame' },

  // 5. Wall Treatments & Murals (14 items)
  { sku: 'FNT-WAL-001', name: 'Reception Wall', category: 'Wall Treatments & Murals', room_tag: 'Entrance / Reception', min: 320000, max: 320000, dimensions: 'Full Feature Wall Panelling Assembly', material: 'Architectural Wood Slats, Veneer & Trim Moulding' },
  { sku: 'FNT-WAL-002', name: 'Executive Office Front Wall', category: 'Wall Treatments & Murals', room_tag: 'Home Office', min: 285000, max: 285000, dimensions: 'Executive Feature Front Wall Cladding', material: 'Walnut Veneer Panelling & Subtle Brass Channels' },
  { sku: 'FNT-WAL-003', name: 'Executive Office Opposite Wall', category: 'Wall Treatments & Murals', room_tag: 'Home Office', min: 240000, max: 240000, dimensions: 'Executive Backdrop / Opposite Wall Treatment', material: 'Acoustic/Timber Panelling & Architectural Shelving Recess' },
  { sku: 'FNT-WAL-004', name: 'VIP Sitting Area Wall', category: 'Wall Treatments & Murals', room_tag: 'Drawing Room', min: 175000, max: 175000, dimensions: 'Formal VIP Lounge Accent Wall', material: 'Custom Moulded Panels & Satin Architectural Finish' },
  { sku: 'FNT-WAL-005', name: 'Drawing Room Nova Paint', category: 'Wall Treatments & Murals', room_tag: 'Drawing Room', min: 120000, max: 120000, dimensions: 'Drawing Room Textured Nova Metallic/Mineral Finish', material: 'Specialty Decorative Nova Architectural Wall Coating' },
  { sku: 'FNT-WAL-006', name: 'Dining Area Marblized Front Wall', category: 'Wall Treatments & Murals', room_tag: 'Dining Room', min: 360000, max: 360000, dimensions: 'Full-Height Dining Feature Wall', material: 'Marblized Architectural Cladding & Brass Accent Strips' },
  { sku: 'FNT-WAL-007', name: 'Executive Corner Rack', category: 'Wall Treatments & Murals', room_tag: 'Home Office', min: 165000, max: 165000, dimensions: 'Built-In Corner Architectural Display Rack', material: 'Veneered Joinery & Recessed LED Channel Readiness' },
  { sku: 'FNT-WAL-008', name: 'FF Stair Wall Murals', category: 'Wall Treatments & Murals', room_tag: 'Staircase / Hallway', min: 380000, max: 380000, dimensions: 'Double-Height / First Floor Stairwell Mural Assembly', material: 'Bespoke Relief Panels & Architectural Mural Craft' },
  { sku: 'FNT-WAL-009', name: 'FF Staffroom Minimal Wall', category: 'Wall Treatments & Murals', room_tag: 'Study / Staffroom', min: 137000, max: 137000, dimensions: 'Clean Minimalist Wall Panelling Unit', material: 'Matte Laminate / Timber Batten Detailing' },
  { sku: 'FNT-WAL-010', name: 'Prayer/Head Office Wall', category: 'Wall Treatments & Murals', room_tag: 'Prayer Room / Office', min: 160000, max: 160000, dimensions: 'Serene Architectural Feature Wall', material: 'Geometric Wood Fretwork & Warm Neutral Panelling' },
  { sku: 'FNT-WAL-011', name: 'FF Master Bed Wall', category: 'Wall Treatments & Murals', room_tag: 'Master Bedroom', min: 445000, max: 445000, dimensions: 'First Floor Master Headboard Feature Wall', material: 'Fluted Timber, Veneer & Upholstered Panel Inserts' },
  { sku: 'FNT-WAL-012', name: 'FF Master Bed Media Wall', category: 'Wall Treatments & Murals', room_tag: 'Master Bedroom', min: 350000, max: 350000, dimensions: 'Master Suite Opposite TV & Media Feature Wall', material: 'Veneered Joinery, Floating Console & Louver Accents' },
  { sku: 'FNT-WAL-013', name: 'FF Bed 2 Bedwall', category: 'Wall Treatments & Murals', room_tag: 'Bedroom', min: 340000, max: 340000, dimensions: 'Bedroom 2 Full Headboard Feature Wall', material: 'Timber Panelling & Tailored Wall Sections' },
  { sku: 'FNT-WAL-014', name: 'FF Bed 2 Media Wall', category: 'Wall Treatments & Murals', room_tag: 'Bedroom', min: 265000, max: 265000, dimensions: 'Bedroom 2 TV Media Wall Unit', material: 'Engineered Wood Veneer & Concealed Wiring Backdrop' },

  // 6. Office & Commercial Furniture (15 items)
  { sku: 'FNT-OFC-001', name: 'Lobby Reception Curve Sofa & Table', category: 'Office & Commercial Furniture', room_tag: 'Office / Reception', min: 475000, max: 475000, dimensions: 'Commercial/Home-Office Lobby Curve Sofa + Companion Table', material: 'Heavy-Duty Hardwood & Commercial Grade Upholstery' },
  { sku: 'FNT-OFC-002', name: 'Reception Podium Table', category: 'Office & Commercial Furniture', room_tag: 'Office / Reception', min: 85000, max: 85000, dimensions: 'Standing Greeter / Reception Podium', material: 'Veneered Wood & Brushed Trim' },
  { sku: 'FNT-OFC-003', name: 'Reception Table', category: 'Office & Commercial Furniture', room_tag: 'Office / Reception', min: 120000, max: 120000, dimensions: 'Front Desk Reception Counter Table', material: 'Engineered Hardwood, Modesty Panel & Cable Grommets' },
  { sku: 'FNT-OFC-004', name: 'Reception TV Console', category: 'Office & Commercial Furniture', room_tag: 'Office / Reception', min: 120000, max: 120000, dimensions: 'Reception Waiting Lounge Media Unit', material: 'Hardwood Veneer & Storage Cabinets' },
  { sku: 'FNT-OFC-005', name: 'Executive Office Table & Chair', category: 'Office & Commercial Furniture', room_tag: 'Home Office', min: 300000, max: 300000, dimensions: 'Executive Director Desk + Side Return + High-Back Chair', material: 'Walnut Veneer Desk & Ergonomic Upholstered Chair' },
  { sku: 'FNT-OFC-006', name: 'BM Manager Table', category: 'Office & Commercial Furniture', room_tag: 'Home Office', min: 150000, max: 150000, dimensions: 'Managerial Desk with Drawer Pedestal', material: 'Seasoned Wood Veneer & Matte Metal Hardware' },
  { sku: 'FNT-OFC-007', name: 'BM Manager Chair', category: 'Office & Commercial Furniture', room_tag: 'Home Office', min: 50000, max: 50000, dimensions: 'Ergonomic Swivel Manager Task Chair', material: 'High-Density Cushion, Tilt Mechanism & Castors' },
  { sku: 'FNT-OFC-008', name: 'Double-Sided Workstation 8 Persons', category: 'Office & Commercial Furniture', room_tag: 'Commercial Studio', min: 310000, max: 310000, dimensions: '8-Seat Face-to-Face Modular Workstation Cluster', material: 'Powder-Coated Steel Frame, Acoustic Divider & Worktops' },
  { sku: 'FNT-OFC-009', name: 'Workstation Tables 15 Persons', category: 'Office & Commercial Furniture', room_tag: 'Commercial Studio', min: 350000, max: 350000, dimensions: '15-Person Linear / Cluster Workstation System', material: 'Engineered Tops, Integrated Trunking & Steel Base' },
  { sku: 'FNT-OFC-010', name: 'Conference Table + 15 Chairs', category: 'Office & Commercial Furniture', room_tag: 'Boardroom', min: 1900000, max: 1900000, dimensions: 'Grand Boardroom Table + 15 Executive Conference Chairs', material: 'Signature Veneer Table, Power Hatch & 15 Chairs' },
  { sku: 'FNT-OFC-011', name: 'FF Meeting Room Conference Table', category: 'Office & Commercial Furniture', room_tag: 'Meeting Room', min: 490000, max: 490000, dimensions: 'First Floor Meeting Room Conference Table', material: 'Architectural Wood Veneer & Concealed Wire Management' },
  { sku: 'FNT-OFC-012', name: '17 Meeting Room Chairs', category: 'Office & Commercial Furniture', room_tag: 'Meeting Room', min: 340000, max: 340000, dimensions: 'Complete Set of 17 Matching Conference Chairs', material: 'Ergonomic Upholstered Meeting Seating' },
  { sku: 'FNT-OFC-013', name: 'File Cabinet Rack', category: 'Office & Commercial Furniture', room_tag: 'Home Office', min: 130000, max: 130000, dimensions: 'Full-Height Document & Archival Storage Cabinet', material: 'Lockable Wood Veneer Cabinetry' },
  { sku: 'FNT-OFC-014', name: 'Lunch Tables (6 Persons)', category: 'Office & Commercial Furniture', room_tag: 'Dining / Staff Cafeteria', min: 180000, max: 180000, dimensions: '6-Person Cafeteria / Dining Table Assembly', material: 'Durable Hardwood / Laminate Top & Heavy Pedestal' },
  { sku: 'FNT-OFC-015', name: 'Lunch Table (Double Pedestal)', category: 'Office & Commercial Furniture', room_tag: 'Dining / Staff Cafeteria', min: 40000, max: 40000, dimensions: 'Compact Double-Pedestal Dining Table', material: 'Engineered Top & Dual Cast/Steel Pedestal Base' },
];

export const VERIFIED_FANTAC_PRODUCTS: SeedProduct[] = rawFantacCatalog.map((item) => ({
  id: item.sku.toLowerCase(),
  vendor_id: 'vendor-fantac-lahore',
  sku: item.sku,
  name: item.name,
  category: item.category,
  room_tag: item.room_tag,
  price_pkr_min: item.min,
  price_pkr_max: item.max,
  dimensions: item.dimensions,
  material: item.material,
  product_url: FANTAC_INSTAGRAM_URL,
  availability_status: 'Verified Fantac Catalog — Order via Miss Sumbal / DHA Bedian Rd Showroom',
  is_verified_real: 1,
}));

export const VERIFIED_ARCHITECT_FIRMS: SeedArchitect[] = [
  {
    id: 'arch-primary-partner',
    firm_name: null, // Strictly unfabricated: flagged as Admin-Editable Real-Time CMS field
    firm_name_admin_editable: 1,
    contact_title: 'Primary Designated Lead Architect (Direct WhatsApp Desk)',
    display_phone: '03054507020',
    whatsapp_number: '923054507020',
    is_primary_partner: 1,
    address: 'Lahore (Exact studio address editable live in Admin CMS)',
    city: 'Lahore',
    latitude: 31.4725,
    longitude: 74.4112,
    instagram_url: null, // Flagged as Admin-Editable Real-Time CMS field until linked by Admin
    website_url: null,
    rate_per_sqft_pkr: null,
    packages_json: JSON.stringify([
      'Architectural 2D Floor Plans & LDA/DHA Submission Drawings',
      '3D Exterior Front & Side Elevation Visualization',
      'Structural Grid Coordination & Site Supervision Consultation',
    ]),
    portfolio_note:
      'Verified primary WhatsApp architect consultation desk (03054507020). Firm title, official Instagram URL, and per-sqft fee schedule are live admin-editable database fields.',
    unseeded_fields_json: JSON.stringify(['firm_name', 'instagram_url', 'website_url', 'rate_per_sqft_pkr']),
    verified: 1,
  },
  {
    id: 'arch-amer-adnan-lahore',
    firm_name: 'Amer Adnan Associates',
    firm_name_admin_editable: 0,
    contact_title: 'Verified Lahore Directory Reference — Gulberg III',
    display_phone: null,
    whatsapp_number: null,
    is_primary_partner: 0,
    address: 'Gulberg III, Lahore, Punjab, Pakistan',
    city: 'Lahore',
    latitude: 31.5104,
    longitude: 74.3441,
    instagram_url: 'https://www.instagram.com/ameradnanassociates/',
    website_url: 'https://www.ameradnan.com',
    rate_per_sqft_pkr: null,
    packages_json: JSON.stringify([
      'Residential Architecture & Turnkey Modern Villas (DHA & Bahria Town Lahore)',
      'Luxury Interior Design & Bespoke Spatial Planning',
    ]),
    portfolio_note: 'Verified Lahore architectural & interior design practice sourced from public web records (ameradnan.com).',
    unseeded_fields_json: JSON.stringify(['rate_per_sqft_pkr', 'whatsapp_number']),
    verified: 1,
  },
];

export const VERIFIED_MATERIAL_RATES: SeedMaterialRate[] = [
  {
    id: 'mat-cement-opc',
    category: 'Grey Structure',
    item_name: 'Ordinary Portland Cement (OPC 50kg)',
    brand_or_grade: 'Maple Leaf / DG Khan / Bestway Grade-A',
    unit: '50 kg Bag',
    rate_pkr_min: 1530,
    rate_pkr_max: 1660,
    rate_pkr_default: 1590,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore Dec 2026 dealer retail range (excl. bulk unloading)',
  },
  {
    id: 'mat-steel-g60',
    category: 'Grey Structure',
    item_name: 'Deformed Reinforcing Steel Bar (Sarya)',
    brand_or_grade: 'Grade-60 Prime Branded (Mughal / Amreli / Ittefaq)',
    unit: 'Metric Ton',
    rate_pkr_min: 250000,
    rate_pkr_max: 265000,
    rate_pkr_default: 258000,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore Dec 2026 branded Grade-60 market rate (Rs. 250–265/kg)',
  },
  {
    id: 'mat-bricks-awal',
    category: 'Grey Structure',
    item_name: 'A-Class First Quality Kiln Bricks (Awal)',
    brand_or_grade: 'Awal Machine/Kiln Grade-A',
    unit: '1,000 Bricks',
    rate_pkr_min: 21500,
    rate_pkr_max: 25000,
    rate_pkr_default: 23000,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore suburban kiln delivered average Dec 2026',
  },
  {
    id: 'mat-sand-ravi',
    category: 'Grey Structure',
    item_name: 'Masonry & Plaster Sand (Ravi Retti)',
    brand_or_grade: 'Washed Ravi Sand',
    unit: 'Cubic Foot (CFT)',
    rate_pkr_min: 70,
    rate_pkr_max: 100,
    rate_pkr_default: 85,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore Dec 2026 trolley/dumper CFT rate',
  },
  {
    id: 'mat-sand-chenab',
    category: 'Grey Structure',
    item_name: 'Coarse Concrete Sand (Chenab)',
    brand_or_grade: 'Screened Chenab River Sand',
    unit: 'Cubic Foot (CFT)',
    rate_pkr_min: 90,
    rate_pkr_max: 110,
    rate_pkr_default: 100,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore Dec 2026 RCC slab & column mix rate',
  },
  {
    id: 'mat-crush-margalla',
    category: 'Grey Structure',
    item_name: 'Stone Aggregate Crush (Bajri)',
    brand_or_grade: 'Margalla / Sargodha Screened Crush',
    unit: 'Cubic Foot (CFT)',
    rate_pkr_min: 65,
    rate_pkr_max: 85,
    rate_pkr_default: 78,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore Dec 2026 aggregate rate (varies by haul distance)',
  },
  {
    id: 'mat-electrical-copper',
    category: 'Electrical',
    item_name: 'Complete Concealed Copper Wiring & DBs',
    brand_or_grade: 'Pakistan Cables / Fast Cables + Schneider Breakers',
    unit: 'Sq. Ft. Covered',
    rate_pkr_min: 480,
    rate_pkr_max: 780,
    rate_pkr_default: 620,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Preliminary residential allowance per covered sq.ft.',
  },
  {
    id: 'mat-plumbing-pprc',
    category: 'Plumbing',
    item_name: 'PPRC Hot/Cold Piping & UPVC Drainage',
    brand_or_grade: 'Popular / Dadex / Master Sanitary Rough-In',
    unit: 'Sq. Ft. Covered',
    rate_pkr_min: 420,
    rate_pkr_max: 690,
    rate_pkr_default: 540,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Preliminary residential plumbing allowance per sq.ft.',
  },
  {
    id: 'mat-flooring-porcelain',
    category: 'Flooring',
    item_name: 'Porcelain Tile / Marble Flooring Base',
    brand_or_grade: 'AAA Porcelain / Fantac Marble Base Rs. 1,500/sqft',
    unit: 'Sq. Ft.',
    rate_pkr_min: 650,
    rate_pkr_max: 1650,
    rate_pkr_default: 1150,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Aligned with Lahore tile market & Fantac Rs. 1,500/sqft marble base',
  },
  {
    id: 'mat-paint-emulsion',
    category: 'Paint',
    item_name: 'Interior Matt Emulsion & Exterior WeatherShield',
    brand_or_grade: 'Berger / ICI Dulux Complete Prep + 3 Coats',
    unit: 'Sq. Ft. Covered',
    rate_pkr_min: 290,
    rate_pkr_max: 490,
    rate_pkr_default: 380,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore residential finishing estimate Dec 2026',
  },
  {
    id: 'mat-doors-windows',
    category: 'Doors/Windows',
    item_name: 'Solid Ash/Engineered Doors & Double-Glazed Aluminium',
    brand_or_grade: '1.6–2.0mm Anodized Aluminium + Solid Wood Frames',
    unit: 'Sq. Ft. Covered',
    rate_pkr_min: 750,
    rate_pkr_max: 1350,
    rate_pkr_default: 980,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Lahore architectural joinery & glazing allowance',
  },
  {
    id: 'mat-labour-contract',
    category: 'Labour',
    item_name: 'Skilled Civil & Finishing Labour Rate',
    brand_or_grade: 'Lahore DHA / LDA Standard Supervision Crew',
    unit: 'Sq. Ft. Covered',
    rate_pkr_min: 950,
    rate_pkr_max: 1450,
    rate_pkr_default: 1180,
    city: 'Lahore',
    price_date: '2026-12-19',
    source_note: 'Covers masonry, shuttering, curing, plaster & tile fixing labour',
  },
];

export const VERIFIED_SOCIETY_BYLAWS: SeedBylaw[] = [
  {
    id: 'bylaw-lda-10marla',
    authority_code: 'LDA',
    authority_name: 'Lahore Development Authority (LDA)',
    plot_size_label: '10 Marla (35 x 65 ft)',
    front_setback_ft: 10,
    rear_setback_ft: 5,
    side_setback_ft: 5,
    max_ground_coverage_pct: 65,
    max_height_ft: 38,
    max_floors: 'Ground + First Floor + Mumty (Basement optional per street width)',
    basement_allowed: 1,
    whatsapp_contact: '923234424138',
    checklist_json: JSON.stringify([
      'Attested CNIC copies & Ownership / Allotment / Transfer Letter',
      'Fresh Site Plan & Demarcation Certificate from relevant scheme',
      'Architectural Submission Drawings signed by PCATP-registered Architect',
      'Structural Stability Certificate signed by PEC-registered Structural Engineer',
      'Rainwater Harvesting & Solar Provision Declaration per current LDA regulations',
    ]),
  },
  {
    id: 'bylaw-dha-10marla',
    authority_code: 'DHA Lahore',
    authority_name: 'Defence Housing Authority (DHA Lahore)',
    plot_size_label: '10 Marla (35 x 65 ft)',
    front_setback_ft: 10,
    rear_setback_ft: 5,
    side_setback_ft: 5,
    max_ground_coverage_pct: 65,
    max_height_ft: 35,
    max_floors: 'Basement + Ground + First Floor + Mumty',
    basement_allowed: 1,
    whatsapp_contact: '923234424138',
    checklist_json: JSON.stringify([
      'DHA Site Plan issued by Building Control Branch',
      'Architectural & MEP Submission Set by DHA-panel registered Architect',
      'Soil Investigation & Structural Drawings by DHA-approved Structural Engineer',
      'Undertaking for Ramp Slope, Boundary Wall Height & Underground Water Tank',
    ]),
  },
  {
    id: 'bylaw-bahria-1kanal',
    authority_code: 'Bahria Town',
    authority_name: 'Bahria Town Lahore',
    plot_size_label: '1 Kanal (50 x 90 ft)',
    front_setback_ft: 15,
    rear_setback_ft: 7,
    side_setback_ft: 5,
    max_ground_coverage_pct: 55,
    max_height_ft: 38,
    max_floors: 'Basement + Ground + First Floor + Servant Quarter',
    basement_allowed: 1,
    whatsapp_contact: '923234424138',
    checklist_json: JSON.stringify([
      'Possession Letter & No-Dues Clearance from Bahria Town Design Wing',
      'Architectural & Elevation Drawings conforming to sector streetscape rules',
      'Structural Design Vetting & MEP Load Sheet',
    ]),
  },
];
