import { NextResponse } from 'next/server';
import { generateOtp, hashPassword } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/mailer';
import { formatZodError, registerSchema } from '@/lib/validation';
import { db } from '@/prisma/db';

const OTP_TTL_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { fullName, email, password } = parsed.data;

    const existing = await db.orm.User.where({ email }).first();
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const otpCode = generateOtp();
    const otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);

    await db.orm.User.create({
      fullName,
      email,
      passwordHash,
      role: 'Student',
      isVerified: false,
      otpCode,
      otpExpiresAt,
      resetToken: null,
      resetTokenExpiresAt: null,
      lastLoginAt: null,
    });

    const { sentViaSmtp } = await sendOtpEmail(email, otpCode, fullName);
    const isProd = process.env.NODE_ENV === 'production';

    return NextResponse.json(
      {
        message: 'Account created. Please verify your email with the 6-digit OTP.',
        email,
        ...(!sentViaSmtp && !isProd
          ? {
              devOtp: otpCode,
              devNotice: 'SMTP is not configured. Using devOtp for local testing.',
            }
          : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ error: 'Unable to register account.' }, { status: 500 });
  }
}
