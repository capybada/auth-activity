import 'dotenv/config';
import { hashPassword } from '../lib/auth';
import { db } from './db';

async function seed() {
  const verifiedEmail = 'alice.student@example.com';
  const unverifiedEmail = 'bob.pending@example.com';

  const existingAlice = await db.orm.User.where({ email: verifiedEmail }).first();
  if (!existingAlice) {
    const passwordHash = await hashPassword('Password123');
    await db.orm.User.create({
      fullName: 'Alice Johnson',
      email: verifiedEmail,
      passwordHash,
      role: 'Student',
      isVerified: true,
      otpCode: null,
      otpExpiresAt: null,
      resetToken: null,
      resetTokenExpiresAt: null,
      lastLoginAt: new Date(),
    });
    console.log(`Created verified user: ${verifiedEmail} / Password123`);
  } else {
    console.log(`Verified user already exists: ${verifiedEmail}`);
  }

  const existingBob = await db.orm.User.where({ email: unverifiedEmail }).first();
  if (!existingBob) {
    const passwordHash = await hashPassword('Password123');
    await db.orm.User.create({
      fullName: 'Bob Patel',
      email: unverifiedEmail,
      passwordHash,
      role: 'Student',
      isVerified: false,
      otpCode: '123456',
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      resetToken: null,
      resetTokenExpiresAt: null,
      lastLoginAt: null,
    });
    console.log(`Created unverified user: ${unverifiedEmail} / Password123 (OTP: 123456)`);
  } else {
    console.log(`Unverified user already exists: ${unverifiedEmail}`);
  }
}

seed()
  .then(() => {
    console.log('Seed completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  });
