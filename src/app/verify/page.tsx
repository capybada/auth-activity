'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { OtpBoxedInput } from '@/components/OtpBoxedInput';

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') ?? '';
  const initialDevOtp = searchParams.get('devOtp') ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState(initialDevOtp);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter a valid 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Verification failed.');
        return;
      }

      setMessage('Email verified! Redirecting to sign in...');
      setTimeout(() => {
        router.push('/login?verified=1');
      }, 900);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError('');
    setMessage('');
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }

    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not resend OTP.');
        return;
      }
      setMessage('A fresh 6-digit code has been sent.');
      if (data.devOtp) {
        setDevOtp(data.devOtp);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={handleVerify} className="space-y-4" noValidate>
      {devOtp && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-xs text-center"
          style={{
            background: 'var(--surface-elevated)',
            border: '1px dashed var(--border-strong)',
            color: 'var(--muted-ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          <span className="font-semibold">Dev mode OTP:</span>{' '}
          <span
            className="text-sm font-bold tracking-[0.25em] ml-1"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)' }}
          >
            {devOtp}
          </span>
        </div>
      )}

      {error && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-sm"
          style={{
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border-strong)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-sm"
          style={{
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          {message}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}>
          Email address
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="alice@example.com"
          required
          className="wf-input"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2.5 text-center" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}>
          6-digit verification code
        </label>
        <div className="flex justify-center">
          <OtpBoxedInput
            length={6}
            value={otp}
            onChange={(val) => {
              setOtp(val);
              if (error) setError('');
            }}
            error={Boolean(error)}
            success={Boolean(message) && message.includes('verified')}
            autoClearOnError={false}
            autoClearOnSuccess={false}
            autoFocus
            disabled={loading}
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className="wf-pill-primary w-full">
        {loading ? 'Verifying...' : 'Verify email'}
      </button>

      <button type="button" onClick={handleResend} disabled={resending} className="wf-pill-secondary w-full">
        {resending ? 'Sending new code...' : 'Resend OTP'}
      </button>
    </form>
  );
}

export default function VerifyPage() {
  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit OTP sent to your email address. Codes expire after 10 minutes."
      avatarSeed="verify-otp"
      footer={
        <>
          Back to{' '}
          <Link href="/login" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ink)' }}>
            Sign in
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-center" style={{ color: 'var(--muted-ink)' }}>Loading...</p>}>
        <VerifyForm />
      </Suspense>
    </AuthShell>
  );
}
