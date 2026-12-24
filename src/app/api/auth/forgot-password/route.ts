import { NextResponse } from 'next/server';
import { generateResetToken } from '@/lib/auth';
import { sendPasswordResetEmail } from '@/lib/mailer';
import { forgotPasswordSchema, formatZodError } from '@/lib/validation';
import { db } from '@/prisma/db';

const RESET_TTL_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { email } = parsed.data;
    const user = await db.orm.User.where({ email }).first();

    // Always return a generic success message to avoid leaking account existence.
    const genericMessage =
      'If an account exists for that email, a password reset link has been sent.';

    if (!user) {
      return NextResponse.json({ message: genericMessage });
    }

    const { rawToken, tokenHash } = generateResetToken();
    const resetTokenExpiresAt = new Date(Date.now() + RESET_TTL_MS);

    await db.orm.User.where({ id: user.id }).updateFirst({
      resetToken: tokenHash,
      resetTokenExpiresAt,
    });

    const baseUrl = process.env.APP_URL ?? 'http://localhost:3000';
    const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;
    const { sentViaSmtp } = await sendPasswordResetEmail(email, resetUrl, user.fullName);
    const isProd = process.env.NODE_ENV === 'production';

    return NextResponse.json({
      message: genericMessage,
      ...(!sentViaSmtp && !isProd
        ? {
            devResetToken: rawToken,
            devResetUrl: resetUrl,
            devNotice: 'SMTP is not configured. Using devResetUrl for local testing.',
          }
        : {}),
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Unable to process password reset request.' }, { status: 500 });
  }
}
