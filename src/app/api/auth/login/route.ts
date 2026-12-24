import { NextResponse } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  serializeUser,
  signSessionToken,
  verifyPassword,
} from '@/lib/auth';
import { formatZodError, loginSchema } from '@/lib/validation';
import { db } from '@/prisma/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { email, password } = parsed.data;
    const user = await db.orm.User.where({ email }).first();
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const validPassword = await verifyPassword(password, user.passwordHash);
    if (!validPassword) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.isVerified) {
      return NextResponse.json(
        {
          error: 'Please verify your email address before signing in.',
          requiresVerification: true,
          email: user.email,
        },
        { status: 403 }
      );
    }

    const lastLoginAt = new Date();
    await db.orm.User.where({ id: user.id }).updateFirst({ lastLoginAt });

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      message: 'Signed in successfully.',
      user: serializeUser({ ...user, lastLoginAt }),
    });
    response.cookies.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Unable to sign in.' }, { status: 500 });
  }
}
