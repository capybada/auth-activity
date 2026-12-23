import { NextResponse } from 'next/server';
import { isExpired } from '@/lib/auth';
import { formatZodError, verifyOtpSchema } from '@/lib/validation';
import { db } from '@/prisma/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { email, otp } = parsed.data;
    const user = await db.orm.User.where({ email }).first();
    if (!user) {
      return NextResponse.json({ error: 'No account found for this email.' }, { status: 404 });
    }

    if (user.isVerified) {
      return NextResponse.json({ message: 'Email is already verified.' }, { status: 200 });
    }

    if (!user.otpCode || user.otpCode !== otp) {
      return NextResponse.json({ error: 'Invalid verification code.' }, { status: 400 });
    }

    if (isExpired(user.otpExpiresAt)) {
      return NextResponse.json(
        { error: 'Verification code has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    await db.orm.User.where({ id: user.id }).updateFirst({
      isVerified: true,
      otpCode: null,
      otpExpiresAt: null,
    });

    return NextResponse.json({ message: 'Email verified successfully. You can now sign in.' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({ error: 'Unable to verify code.' }, { status: 500 });
  }
}
