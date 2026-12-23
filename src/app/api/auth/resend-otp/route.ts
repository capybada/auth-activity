import { NextResponse } from 'next/server';
import { generateOtp } from '@/lib/auth';
import { sendOtpEmail } from '@/lib/mailer';
import { formatZodError, resendOtpSchema } from '@/lib/validation';
import { db } from '@/prisma/db';

const OTP_TTL_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { email } = parsed.data;
    const user = await db.orm.User.where({ email }).first();
    if (!user) {
      return NextResponse.json({ error: 'No account found for this email.' }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ error: 'This email is already verified.' }, { status: 400 });
    }

    const otpCode = generateOtp();
    const otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);

    await db.orm.User.where({ id: user.id }).updateFirst({
      otpCode,
      otpExpiresAt,
    });

    const { sentViaSmtp } = await sendOtpEmail(email, otpCode, user.fullName);
    const isProd = process.env.NODE_ENV === 'production';

    return NextResponse.json({
      message: 'A fresh verification code has been sent.',
      ...(!sentViaSmtp && !isProd
        ? {
            devOtp: otpCode,
            devNotice: 'SMTP is not configured. Using devOtp for local testing.',
          }
        : {}),
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return NextResponse.json({ error: 'Unable to resend verification code.' }, { status: 500 });
  }
}
