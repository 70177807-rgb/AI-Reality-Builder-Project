import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb } from '@/lib/db';

export const SESSION_COOKIE_NAME = 'arb_session';
const SESSION_DURATION_DAYS = 14;

export interface AuthenticatedUser {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'user' | 'admin';
  preferred_language: 'en' | 'ur';
  city: string;
  area: string | null;
  company_name: string | null;
  bio: string | null;
  created_at: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (derived.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derived, keyBuffer);
}

export function hashSessionToken(rawToken: string): string {
  const secret = process.env.AUTH_SESSION_SECRET || 'arb-local-dev-hmac-key-lahore';
  return crypto.createHmac('sha256', secret).update(rawToken).digest('hex');
}

export function createUserSession(
  userId: string,
  meta?: { ipAddress?: string | null; userAgent?: string | null }
): { rawToken: string; expiresAt: Date } {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);

  db.prepare(`
    INSERT INTO sessions (id, user_id, token_hash, ip_address, user_agent, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    userId,
    tokenHash,
    meta?.ipAddress ?? null,
    meta?.userAgent ?? null,
    expiresAt.toISOString(),
    now.toISOString()
  );

  return { rawToken, expiresAt };
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const db = getDb();
    const nowIso = new Date().toISOString();

    const row = db
      .prepare(`
        SELECT u.id, u.full_name, u.email, u.phone, u.role, u.preferred_language, u.created_at,
               COALESCE(up.city, 'Lahore') as city, up.area, up.company_name, up.bio, s.expires_at
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        LEFT JOIN user_profiles up ON up.user_id = u.id
        WHERE s.token_hash = ? AND s.expires_at > ?
      `)
      .get(tokenHash, nowIso) as (AuthenticatedUser & { expires_at: string }) | undefined;

    if (!row) return null;

    return {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      preferred_language: row.preferred_language,
      city: row.city,
      area: row.area,
      company_name: row.company_name,
      bio: row.bio,
      created_at: row.created_at,
    };
  } catch {
    return null;
  }
}

export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    const db = getDb();
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  }
}
