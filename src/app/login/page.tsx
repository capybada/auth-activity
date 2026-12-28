'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifiedNotice = searchParams.get('verified') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [needsVerifyEmail, setNeedsVerifyEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNeedsVerifyEmail('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Sign in failed.');
        if (data.requiresVerification && data.email) {
          setNeedsVerifyEmail(data.email);
        }
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {verifiedNotice && (
        <div
          className="rounded-xl px-3.5 py-2.5 text-sm"
          style={{
            background: 'var(--surface-elevated)',
            border: '1px solid var(--border)',
            color: 'var(--ink)',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Your email is verified. Please sign in to continue.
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
          <p>{error}</p>
          {needsVerifyEmail && (
            <Link
              href={`/verify?email=${encodeURIComponent(needsVerifyEmail)}`}
              className="mt-1 inline-block font-semibold underline underline-offset-4"
            >
              Verify your email now
            </Link>
          )}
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
          placeholder="alice.student@example.com"
          required
          className="wf-input"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="password" className="block text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}>
            Password
          </label>
          <Link
            href="/forgot-password"
            className="text-xs underline underline-offset-4"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--muted-ink)' }}
          >
            Forgot password?
          </Link>
        </div>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          className="wf-input"
        />
      </div>

      <button type="submit" disabled={loading} className="wf-pill-primary w-full mt-2">
        {loading ? 'Signing in...' : 'Sign in'}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in"
      subtitle="Enter your verified email and password to access your dashboard."
      avatarSeed="winkfold-login"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ink)' }}>
            Register
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-center" style={{ color: 'var(--muted-ink)' }}>Loading...</p>}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
