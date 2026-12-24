import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, serializeUser } from '@/lib/auth';
import { db } from '@/prisma/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const user = await db.orm.User.where({ id: session.userId }).first();
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 401 });
    }

    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    console.error('Get me error:', error);
    return NextResponse.json({ error: 'Unable to load profile.' }, { status: 500 });
  }
}
