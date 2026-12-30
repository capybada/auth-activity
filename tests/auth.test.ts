import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { beforeAll, describe, expect, it } from 'vitest';

const TEST_DB_PATH = path.resolve(process.cwd(), 'test.db');

function makeJsonRequest(url: string, method: string, body?: unknown, cookie?: string) {
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (cookie) {
    headers['Cookie'] = cookie;
  }
  return new NextRequest(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

let registerPOST: typeof import('@/app/api/auth/register/route').POST;
let verifyOtpPOST: typeof import('@/app/api/auth/verify-otp/route').POST;
let resendOtpPOST: typeof import('@/app/api/auth/resend-otp/route').POST;
let loginPOST: typeof import('@/app/api/auth/login/route').POST;
let logoutPOST: typeof import('@/app/api/auth/logout/route').POST;
let forgotPasswordPOST: typeof import('@/app/api/auth/forgot-password/route').POST;
let resetPasswordPOST: typeof import('@/app/api/auth/reset-password/route').POST;
let meGET: typeof import('@/app/api/user/me/route').GET;
let db: typeof import('@/prisma/db').db;

beforeAll(async () => {
  // Disable SMTP during tests (setting to '' prevents .env loaders from refilling it)
  process.env.SMTP_HOST = '';
  process.env.SMTP_USER = '';
  process.env.SMTP_PASS = '';

  // Ensure a clean test SQLite database before running the suite.
  for (const suffix of ['', '-wal', '-shm']) {
    const filePath = `${TEST_DB_PATH}${suffix}`;
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  execSync('npx prisma db init', {
    stdio: 'pipe',
    env: {
      ...process.env,
      DATABASE_URL: './test.db',
    },
  });

  ({ db } = await import('@/prisma/db'));
  ({ POST: registerPOST } = await import('@/app/api/auth/register/route'));
  ({ POST: verifyOtpPOST } = await import('@/app/api/auth/verify-otp/route'));
  ({ POST: resendOtpPOST } = await import('@/app/api/auth/resend-otp/route'));
  ({ POST: loginPOST } = await import('@/app/api/auth/login/route'));
  ({ POST: logoutPOST } = await import('@/app/api/auth/logout/route'));
  ({ POST: forgotPasswordPOST } = await import('@/app/api/auth/forgot-password/route'));
  ({ POST: resetPasswordPOST } = await import('@/app/api/auth/reset-password/route'));
  ({ GET: meGET } = await import('@/app/api/user/me/route'));
}, 30000);

describe('Authentication lifecycle', () => {
  const email = 'student.test@example.com';
  const password = 'Password123';
  const newPassword = 'NewPassword456';
  let firstOtp = '';
  let secondOtp = '';
  let authCookie = '';
  let resetToken = '';

  it('rejects invalid email, weak password, and mismatched confirm password on register', async () => {
    const badEmail = await registerPOST(
      makeJsonRequest('http://localhost:3000/api/auth/register', 'POST', {
        fullName: 'Test User',
        email: 'not-an-email',
        password,
        confirmPassword: password,
      })
    );
    expect(badEmail.status).toBe(400);

    const weakPwd = await registerPOST(
      makeJsonRequest('http://localhost:3000/api/auth/register', 'POST', {
        fullName: 'Test User',
        email,
        password: 'weak',
        confirmPassword: 'weak',
      })
    );
    expect(weakPwd.status).toBe(400);

    const mismatch = await registerPOST(
      makeJsonRequest('http://localhost:3000/api/auth/register', 'POST', {
        fullName: 'Test User',
        email,
        password,
        confirmPassword: 'DifferentPassword1',
      })
    );
    expect(mismatch.status).toBe(400);
  });

  it('registers a valid user and hashes the password (never stores plaintext)', async () => {
    const res = await registerPOST(
      makeJsonRequest('http://localhost:3000/api/auth/register', 'POST', {
        fullName: 'Student Tester',
        email,
        password,
        confirmPassword: password,
      })
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.email).toBe(email);
    expect(data.devOtp).toMatch(/^\d{6}$/);
    firstOtp = data.devOtp;

    const stored = await db.orm.User.where({ email }).first();
    expect(stored).not.toBeNull();
    expect(stored!.passwordHash).not.toBe(password);
    expect(stored!.isVerified).toBe(false);
    expect(stored!.otpCode).toBe(firstOtp);
  });

  it('rejects duplicate registration with 409', async () => {
    const res = await registerPOST(
      makeJsonRequest('http://localhost:3000/api/auth/register', 'POST', {
        fullName: 'Duplicate User',
        email,
        password,
        confirmPassword: password,
      })
    );
    expect(res.status).toBe(409);
  });

  it('blocks login for unverified user', async () => {
    const res = await loginPOST(
      makeJsonRequest('http://localhost:3000/api/auth/login', 'POST', {
        email,
        password,
      })
    );
    expect(res.status).toBe(403);
  });

  it('resends a fresh OTP and invalidates the old one', async () => {
    const res = await resendOtpPOST(
      makeJsonRequest('http://localhost:3000/api/auth/resend-otp', 'POST', { email })
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.devOtp).toMatch(/^\d{6}$/);
    secondOtp = data.devOtp;

    // Force mismatch check if RNG ever collided (virtually impossible)
    if (secondOtp !== firstOtp) {
      const oldRes = await verifyOtpPOST(
        makeJsonRequest('http://localhost:3000/api/auth/verify-otp', 'POST', {
          email,
          otp: firstOtp,
        })
      );
      expect(oldRes.status).toBe(400);
    }
  });

  it('rejects wrong OTP and expired OTP', async () => {
    const wrongRes = await verifyOtpPOST(
      makeJsonRequest('http://localhost:3000/api/auth/verify-otp', 'POST', {
        email,
        otp: secondOtp === '000000' ? '111111' : '000000',
      })
    );
    expect(wrongRes.status).toBe(400);

    // Expire OTP in DB
    await db.orm.User.where({ email }).updateFirst({
      otpExpiresAt: new Date(Date.now() - 60_000),
    });

    const expiredRes = await verifyOtpPOST(
      makeJsonRequest('http://localhost:3000/api/auth/verify-otp', 'POST', {
        email,
        otp: secondOtp,
      })
    );
    expect(expiredRes.status).toBe(400);

    // Restore valid expiry for the success test
    await db.orm.User.where({ email }).updateFirst({
      otpExpiresAt: new Date(Date.now() + 10 * 60_000),
    });
  });

  it('verifies OTP and marks user as verified', async () => {
    const res = await verifyOtpPOST(
      makeJsonRequest('http://localhost:3000/api/auth/verify-otp', 'POST', {
        email,
        otp: secondOtp,
      })
    );
    expect(res.status).toBe(200);

    const updated = await db.orm.User.where({ email }).first();
    expect(updated!.isVerified).toBe(true);
    expect(updated!.otpCode).toBeNull();
    expect(updated!.otpExpiresAt).toBeNull();
  });

  it('rejects wrong password on login, succeeds for verified user, sets HttpOnly cookie, and updates lastLoginAt', async () => {
    const badLogin = await loginPOST(
      makeJsonRequest('http://localhost:3000/api/auth/login', 'POST', {
        email,
        password: 'WrongPassword1',
      })
    );
    expect(badLogin.status).toBe(401);

    const res = await loginPOST(
      makeJsonRequest('http://localhost:3000/api/auth/login', 'POST', {
        email,
        password,
      })
    );
    expect(res.status).toBe(200);

    const setCookie = res.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain('auth_token=');
    expect(setCookie.toLowerCase()).toContain('httponly');
    authCookie = setCookie.split(';')[0] ?? '';

    const updated = await db.orm.User.where({ email }).first();
    expect(updated!.lastLoginAt).not.toBeNull();
  });

  it('protects GET /api/user/me and excludes sensitive fields', async () => {
    const unauth = await meGET(makeJsonRequest('http://localhost:3000/api/user/me', 'GET'));
    expect(unauth.status).toBe(401);

    const authRes = await meGET(
      makeJsonRequest('http://localhost:3000/api/user/me', 'GET', undefined, authCookie)
    );
    expect(authRes.status).toBe(200);
    const data = await authRes.json();
    expect(data.user.email).toBe(email);
    expect(data.user.passwordHash).toBeUndefined();
    expect(data.user.otpCode).toBeUndefined();
    expect(data.user.resetToken).toBeUndefined();
  });

  it('handles forgot-password and reset-password lifecycle', async () => {
    const forgotRes = await forgotPasswordPOST(
      makeJsonRequest('http://localhost:3000/api/auth/forgot-password', 'POST', { email })
    );
    expect(forgotRes.status).toBe(200);
    const forgotData = await forgotRes.json();
    expect(forgotData.devResetToken).toBeTruthy();
    resetToken = forgotData.devResetToken;

    const invalidTokenRes = await resetPasswordPOST(
      makeJsonRequest('http://localhost:3000/api/auth/reset-password', 'POST', {
        token: 'invalid-token',
        password: newPassword,
        confirmPassword: newPassword,
      })
    );
    expect(invalidTokenRes.status).toBe(400);

    const resetRes = await resetPasswordPOST(
      makeJsonRequest('http://localhost:3000/api/auth/reset-password', 'POST', {
        token: resetToken,
        password: newPassword,
        confirmPassword: newPassword,
      })
    );
    expect(resetRes.status).toBe(200);

    const oldLogin = await loginPOST(
      makeJsonRequest('http://localhost:3000/api/auth/login', 'POST', {
        email,
        password,
      })
    );
    expect(oldLogin.status).toBe(401);

    const newLogin = await loginPOST(
      makeJsonRequest('http://localhost:3000/api/auth/login', 'POST', {
        email,
        password: newPassword,
      })
    );
    expect(newLogin.status).toBe(200);
  });

  it('clears the auth cookie on logout so subsequent /api/user/me returns 401', async () => {
    const res = await logoutPOST();
    expect(res.status).toBe(200);
    const setCookie = res.headers.get('set-cookie') ?? '';
    expect(setCookie).toContain('auth_token=;');

    const clearedCookie = setCookie.split(';')[0] ?? '';
    const meRes = await meGET(
      makeJsonRequest('http://localhost:3000/api/user/me', 'GET', undefined, clearedCookie)
    );
    expect(meRes.status).toBe(401);
  });
});
