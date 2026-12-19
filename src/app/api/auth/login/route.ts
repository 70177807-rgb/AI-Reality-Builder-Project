import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb, recordVisitorLead } from '@/lib/db';
import { createUserSession, SESSION_COOKIE_NAME, verifyPassword } from '@/lib/auth';
import { checkAuthRateLimit } from '@/lib/auth/rate-limit';

const LoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export async function POST(request: Request) {
  try {
    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const rl = checkAuthRateLimit(`login:${clientIp}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid login input.' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const db = getDb();

    const user = db
      .prepare('SELECT id, full_name, email, phone, password_hash, role FROM users WHERE email = ?')
      .get(email) as
      | {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          password_hash: string;
          role: 'user' | 'admin';
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const { rawToken, expiresAt } = createUserSession(user.id, {
      userAgent: request.headers.get('user-agent'),
    });

    recordVisitorLead({
      user_id: user.id,
      visitor_name: user.full_name,
      email: user.email,
      phone: user.phone,
      source_page: '/auth/login',
      action_type: 'user_login',
    });

    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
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
    console.error('[AUTH LOGIN ERROR]', err);
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please try again.' },
      { status: 500 }
    );
  }
}
