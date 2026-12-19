import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { getDb } from '@/lib/db';

const ProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(7).max(20).optional().or(z.literal('')),
  city: z.string().trim().min(2),
  area: z.string().trim().optional().or(z.literal('')),
  companyName: z.string().trim().optional().or(z.literal('')),
  bio: z.string().trim().max(500).optional().or(z.literal('')),
  preferredLanguage: z.enum(['en', 'ur']),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid profile data.' },
      { status: 400 }
    );
  }

  const { fullName, phone, city, area, companyName, bio, preferredLanguage } = parsed.data;
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE users SET full_name = ?, phone = ?, preferred_language = ?, updated_at = ?
    WHERE id = ?
  `).run(fullName, phone || null, preferredLanguage, now, user.id);

  db.prepare(`
    INSERT INTO user_profiles (user_id, city, area, default_currency, company_name, bio, updated_at)
    VALUES (?, ?, ?, 'PKR', ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      city = excluded.city,
      area = excluded.area,
      company_name = excluded.company_name,
      bio = excluded.bio,
      updated_at = excluded.updated_at
  `).run(user.id, city, area || null, companyName || null, bio || null, now);

  return NextResponse.json({ ok: true });
}
