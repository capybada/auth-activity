'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('Missing reset token. Please use the link from your email.');
      return;
    }
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be 8+ characters and include an uppercase letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not reset password.');
        return;
      }

      setMessage('Password updated! Redirecting to sign in...');
      setTimeout(() => {
        router.push('/login');
      }, 1000);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!token && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-sm"
          style={{
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border-strong)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          No reset token found in the URL. Request a new link from Forgot Password.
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
        <label htmlFor="password" className="block text-sm font-medium mb-1.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}>
          New password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, 1 uppercase, 1 number"
          required
          className="wf-input"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}>
          Confirm new password
        </label>
        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
          required
          className="wf-input"
        />
      </div>

      <button type="submit" disabled={loading || !token} className="wf-pill-primary w-full mt-2">
        {loading ? 'Updating password...' : 'Update password'}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Reset password"
      subtitle="Choose a strong new password for your account."
      avatarSeed="reset-password"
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
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
