'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [devResetUrl, setDevResetUrl] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    setDevResetUrl('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Could not process request.');
        return;
      }

      setMessage(data.message);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email address and we will send you a password reset link."
      avatarSeed={email || 'forgot-password'}
      footer={
        <>
          Remember your password?{' '}
          <Link href="/login" className="font-semibold underline underline-offset-4" style={{ color: 'var(--ink)' }}>
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

        {devResetUrl && (
          <div
            className="rounded-xl px-3.5 py-2.5 text-xs break-all"
            style={{
              background: 'var(--surface-elevated)',
              border: '1px dashed var(--border-strong)',
              color: 'var(--muted-ink)',
              fontFamily: 'var(--font-sans)',
            }}
          >
            <span className="font-semibold">Dev reset link:</span>{' '}
            <Link href={devResetUrl} className="underline" style={{ color: 'var(--accent-gold)' }}>
              {devResetUrl}
            </Link>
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

        <button type="submit" disabled={loading} className="wf-pill-primary w-full mt-2">
          {loading ? 'Sending link...' : 'Send reset link'}
        </button>
      </form>
    </AuthShell>
  );
}
