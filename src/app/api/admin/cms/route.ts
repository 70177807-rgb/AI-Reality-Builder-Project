import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { emitRealtimeEvent } from '@/lib/db/realtime';
import { normalizePakistaniWhatsApp } from '@/lib/utils';

export async function GET() {
  const user = await getCurrentUser();
  const db = getDb();
  const adminCount = (
    db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number }
  ).c;

  if (!user) {
    return NextResponse.json({ error: 'Sign in required.', adminExists: adminCount > 0 }, { status: 401 });
  }

  if (user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin role required.', canBootstrapAdmin: adminCount === 0 },
      { status: 403 }
    );
  }

  const leads = db
    .prepare('SELECT * FROM visitor_leads ORDER BY created_at DESC LIMIT 50')
    .all();
  const allProjects = db
    .prepare(`
      SELECT p.*, u.full_name as owner_name, u.email as owner_email, u.phone as owner_phone
      FROM projects p
      JOIN users u ON u.id = p.user_id
      ORDER BY p.updated_at DESC
      LIMIT 50
    `)
    .all();

  return NextResponse.json({ ok: true, leads, allProjects });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = await request.json();
  const db = getDb();
  const now = new Date().toISOString();

  // Action 1: Bootstrap initial admin account when 0 admins exist in DB
  if (body.action === 'bootstrap_admin') {
    const adminCount = (
      db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get() as { c: number }
    ).c;

    if (adminCount > 0) {
      return NextResponse.json(
        { error: 'An administrator account is already active.' },
        { status: 403 }
      );
    }

    const expectedKey = process.env.ADMIN_SETUP_KEY || 'arb-admin-lahore-2026-bootstrap';
    if (body.setupKey !== expectedKey) {
      return NextResponse.json({ error: 'Invalid ADMIN_SETUP_KEY.' }, { status: 403 });
    }

    db.prepare("UPDATE users SET role = 'admin', updated_at = ? WHERE id = ?").run(now, user.id);
    return NextResponse.json({ ok: true, message: 'Admin privileges activated.' });
  }

  if (user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin privileges required.' }, { status: 403 });
  }

  // Action 2: Update Miss Sumbal (Fantac Furniture) Live WhatsApp Number
  if (body.action === 'update_fantac_whatsapp') {
    const raw = (body.whatsappNumber || '').trim();
    const normalized = raw ? normalizePakistaniWhatsApp(raw) : null;
    if (raw && !normalized) {
      return NextResponse.json(
        { error: 'Enter a valid Pakistani mobile number (e.g. 03001234567 or 923001234567).' },
        { status: 400 }
      );
    }
    db.prepare(`
      UPDATE vendors
      SET whatsapp_number = ?, sales_contact_name = COALESCE(?, sales_contact_name), updated_at = ?
      WHERE slug = 'fantac-furniture'
    `).run(normalized, body.salesContactName?.trim() || null, now);

    emitRealtimeEvent('vendors', 'update', { slug: 'fantac-furniture', whatsapp_number: normalized });
    return NextResponse.json({ ok: true, whatsapp_number: normalized });
  }

  // Action 3: Update Primary Architect Firm Profile (03054507020)
  if (body.action === 'update_primary_architect') {
    const phone = normalizePakistaniWhatsApp(body.whatsappNumber || '03054507020') || '923054507020';
    db.prepare(`
      UPDATE architect_firms
      SET firm_name = ?,
          whatsapp_number = ?,
          display_phone = ?,
          instagram_url = ?,
          website_url = ?,
          rate_per_sqft_pkr = ?,
          address = COALESCE(?, address),
          updated_at = ?
      WHERE id = 'arch-primary-partner'
    `).run(
      body.firmName?.trim() || null,
      phone,
      body.displayPhone?.trim() || '03054507020',
      body.instagramUrl?.trim() || null,
      body.websiteUrl?.trim() || null,
      body.ratePerSqftPkr ? Number(body.ratePerSqftPkr) : null,
      body.address?.trim() || null,
      now
    );

    emitRealtimeEvent('architects', 'update', { id: 'arch-primary-partner' });
    return NextResponse.json({ ok: true });
  }

  // Action 4: Update PKR Material Rate Live
  if (body.action === 'update_material_rate') {
    const rateVal = Number(body.ratePkrDefault);
    if (!body.id || Number.isNaN(rateVal) || rateVal <= 0) {
      return NextResponse.json({ error: 'Valid material ID and positive PKR rate required.' }, { status: 400 });
    }
    const today = now.slice(0, 10);
    db.prepare(`
      UPDATE material_rates
      SET rate_pkr_default = ?, price_date = ?, updated_at = ?
      WHERE id = ?
    `).run(rateVal, today, now, body.id);

    emitRealtimeEvent('rates', 'update', { id: body.id, rate_pkr_default: rateVal });
    return NextResponse.json({ ok: true });
  }

  // Action 5: Update Fantac Product Price Live
  if (body.action === 'update_product_price') {
    const minP = Number(body.priceMin);
    const maxP = Number(body.priceMax || body.priceMin);
    if (!body.id || Number.isNaN(minP) || minP <= 0) {
      return NextResponse.json({ error: 'Valid product ID and PKR price required.' }, { status: 400 });
    }
    db.prepare(`
      UPDATE furniture_products
      SET price_pkr_min = ?, price_pkr_max = ?, updated_at = ?
      WHERE id = ?
    `).run(minP, maxP, now, body.id);

    emitRealtimeEvent('products', 'update', { id: body.id, price_pkr_min: minP });
    return NextResponse.json({ ok: true });
  }

  // Action 6: Add New Verified Fantac Catalog Product Live
  if (body.action === 'add_fantac_product') {
    const sku = String(body.sku || '').trim().toUpperCase();
    const name = String(body.name || '').trim();
    const category = String(body.category || 'Sofas & Living Seating').trim();
    const roomTag = String(body.roomTag || 'TV Lounge / Living').trim();
    const priceMin = Number(body.priceMin);
    const priceMax = Number(body.priceMax || body.priceMin);
    if (!sku || !name || Number.isNaN(priceMin) || priceMin <= 0) {
      return NextResponse.json(
        { error: 'SKU, product name, and positive PKR price are required.' },
        { status: 400 }
      );
    }
    const id = sku.toLowerCase();
    db.prepare(`
      INSERT INTO furniture_products (
        id, vendor_id, sku, name, category, room_tag, price_pkr_min, price_pkr_max,
        dimensions, material, product_url, availability_status, is_verified_real, created_at, updated_at
      ) VALUES (?, 'vendor-fantac-lahore', ?, ?, ?, ?, ?, ?, ?, ?, 'https://www.instagram.com/w.fantacofficial/', 'Verified Fantac Catalog — Order via Miss Sumbal', 1, ?, ?)
      ON CONFLICT(sku) DO UPDATE SET
        name = excluded.name,
        category = excluded.category,
        room_tag = excluded.room_tag,
        price_pkr_min = excluded.price_pkr_min,
        price_pkr_max = excluded.price_pkr_max,
        updated_at = excluded.updated_at
    `).run(
      id,
      sku,
      name,
      category,
      roomTag,
      priceMin,
      priceMax,
      String(body.dimensions || 'Custom Fantac Showroom Specification'),
      String(body.material || 'Seasoned Hardwood & Base Fabric (Rs. 1,000)'),
      now,
      now
    );

    emitRealtimeEvent('products', 'insert', { id, sku, name });
    return NextResponse.json({ ok: true, id });
  }

  return NextResponse.json({ error: 'Unsupported CMS action.' }, { status: 400 });
}
