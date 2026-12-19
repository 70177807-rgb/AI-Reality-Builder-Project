import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, recordVisitorLead } from '@/lib/db';
import { createUserSession, hashPassword, SESSION_COOKIE_NAME } from '@/lib/auth';

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).'),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(10, 'Please enter a valid Pakistani contact number (e.g. 03001234567).')
    .max(20),
  city: z.string().trim().default('Lahore'),
  area: z.string().trim().optional(),
  preferredLanguage: z.enum(['en', 'ur']).default('en'),
  password: z.string().min(8, 'Password must be at least 8 characters long.'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const { fullName, email, phone, city, area, preferredLanguage, password } = parsed.data;
    const db = getDb();

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    db.prepare(`
      INSERT INTO users (id, full_name, email, phone, password_hash, role, preferred_language, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 'user', ?, ?, ?)
    `).run(userId, fullName, email, phone, passwordHash, preferredLanguage, now, now);

    db.prepare(`
      INSERT INTO user_profiles (user_id, city, area, default_currency, updated_at)
      VALUES (?, ?, ?, 'PKR', ?)
    `).run(userId, city || 'Lahore', area ?? null, now);

    recordVisitorLead({
      user_id: userId,
      visitor_name: fullName,
      email,
      phone,
      source_page: '/auth/register',
      action_type: 'user_registered',
      plot_address: area ? `${area}, ${city}` : city,
    });

    const { rawToken, expiresAt } = createUserSession(userId, {
      userAgent: request.headers.get('user-agent'),
    });

    const response = NextResponse.json({
      ok: true,
      user: { id: userId, full_name: fullName, email, phone, role: 'user' },
    });

    response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      expires: expiresAt,
      path: '/',
    });

    return response;
  } catch (err) {
    console.error('[AUTH REGISTER ERROR]', err);
    return NextResponse.json(
      { error: 'Unable to complete registration. Please try again.' },
      { status: 500 }
    );
  }
}
