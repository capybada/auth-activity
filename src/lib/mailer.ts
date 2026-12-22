import nodemailer from 'nodemailer';

function getTransporter() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS ?? '',
        }
      : undefined,
  });
}

function getFromAddress(): string {
  return process.env.SMTP_FROM ?? 'Auth Activity <no-reply@auth-activity.local>';
}

export async function sendOtpEmail(email: string, otpCode: string, fullName: string): Promise<{ sentViaSmtp: boolean }> {
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`\n[DEV EMAIL] Verification OTP for ${fullName} <${email}>: ${otpCode} (valid for 10 minutes)\n`);
    return { sentViaSmtp: false };
  }

  await transporter.sendMail({
    from: getFromAddress(),
    to: email,
    subject: 'Verify your email address',
    text: `Hello ${fullName},\n\nYour 6-digit verification code is: ${otpCode}\n\nThis code expires in 10 minutes.`,
    html: `<p>Hello ${fullName},</p><p>Your 6-digit verification code is:</p><p style="font-size:24px;font-weight:700;letter-spacing:6px;">${otpCode}</p><p>This code expires in 10 minutes.</p>`,
  });
  return { sentViaSmtp: true };
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
  fullName: string
): Promise<{ sentViaSmtp: boolean }> {
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`\n[DEV EMAIL] Password reset link for ${fullName} <${email}>: ${resetUrl} (valid for 15 minutes)\n`);
    return { sentViaSmtp: false };
  }

  await transporter.sendMail({
    from: getFromAddress(),
    to: email,
    subject: 'Reset your password',
    text: `Hello ${fullName},\n\nReset your password using this link (valid for 15 minutes):\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `<p>Hello ${fullName},</p><p>Click the link below to reset your password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
  });
  return { sentViaSmtp: true };
}
