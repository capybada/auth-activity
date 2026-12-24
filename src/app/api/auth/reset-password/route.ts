import { NextResponse } from 'next/server';
import { hashPassword, hashResetToken, isExpired } from '@/lib/auth';
import { formatZodError, resetPasswordSchema } from '@/lib/validation';
import { db } from '@/prisma/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const { token, password } = parsed.data;
    const tokenHash = hashResetToken(token);

    const user = await db.orm.User.where({ resetToken: tokenHash }).first();
    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }

    if (isExpired(user.resetTokenExpiresAt)) {
      return NextResponse.json(
        { error: 'Reset token has expired. Please request a new link.' },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);
    await db.orm.User.where({ id: user.id }).updateFirst({
      passwordHash,
      resetToken: null,
      resetTokenExpiresAt: null,
    });

    return NextResponse.json({ message: 'Password updated successfully. You can now sign in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Unable to reset password.' }, { status: 500 });
  }
}
