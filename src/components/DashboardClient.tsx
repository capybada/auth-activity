'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BadgeCheck,
  Calendar,
  Check,
  Clock,
  Copy,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { LogoutButton } from '@/components/LogoutButton';
import { WinkfoldAvatar } from '@/components/WinkfoldAvatar';

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16, filter: 'blur(5px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.55, delay, ease: EASE },
});

const MOODS = [
  'session locked in',
  'cookies crisp & http-only',
  'otp verified',
  'zero leaks here',
];

export interface DashboardUser {
  fullName: string;
  email: string;
  role: string;
  isVerified: boolean;
  memberSince: string;
  lastLogin: string;
}

export interface ActivityItem {
  title: string;
  time: string;
  status: 'active' | 'done' | 'pending';
}

interface DashboardClientProps {
  user: DashboardUser;
  activityItems: ActivityItem[];
}

export function DashboardClient({ user, activityItems }: DashboardClientProps) {
  const [copied, setCopied] = useState(false);
  const [moodIndex, setMoodIndex] = useState(0);
  const [showMood, setShowMood] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(user.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
  };

  const handleAvatarClick = () => {
    setMoodIndex((prev) => (prev + 1) % MOODS.length);
    setShowMood(true);
    setTimeout(() => setShowMood(false), 2000);
  };

  return (
    <main className="relative z-10 flex-1 mx-auto w-full max-w-5xl px-6 py-12">
      {/* Header */}
      <motion.div
        {...fadeUp(0.04)}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-8"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-5">
          {/* Interactive Avatar + Pop-up Mood Bubble */}
          <div className="relative shrink-0">
            <motion.button
              type="button"
              onClick={handleAvatarClick}
              title="Click me"
              className="block rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{
                background: 'transparent',
                border: 0,
                padding: 0,
                filter: 'var(--piece-shadow)',
              }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.08, rotate: 5 }}
              whileTap={{ scale: 0.92, rotate: -6 }}
            >
              <WinkfoldAvatar name={user.fullName || user.email} size={78} />
            </motion.button>

            <AnimatePresence>
              {showMood && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.85 }}
                  animate={{ opacity: 1, y: -4, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium shadow-sm"
                  style={{
                    background: 'var(--pill-primary-bg)',
                    color: 'var(--pill-primary-fg)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {MOODS[moodIndex]}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="wf-chip" style={{ color: 'var(--ink)' }}>
                <BadgeCheck className="h-3.5 w-3.5" style={{ color: 'var(--accent-gold)' }} />
                <span>{user.isVerified ? 'Verified Account' : 'Unverified'}</span>
              </span>
              <span className="wf-chip">{user.role}</span>
            </div>

            <h1
              className="text-3xl sm:text-4xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.045em' }}
            >
              Welcome back, {user.fullName}
            </h1>
            <p
              className="mt-1 text-sm"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--muted-ink)' }}
            >
              Your session is protected with a signed HTTP-only JWT cookie.
            </p>
          </div>
        </div>

        <motion.div
          className="self-start sm:self-center"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          <LogoutButton />
        </motion.div>
      </motion.div>

      {/* Quick Status Strip */}
      <motion.div
        {...fadeUp(0.14)}
        className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div
          className="wf-card px-5 py-4 flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)' }}
          >
            <KeyRound className="h-4 w-4" style={{ color: 'var(--ink)' }} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--muted-ink)' }}>
              Session
            </p>
            <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Active JWT
            </p>
          </div>
        </div>

        <div
          className="wf-card px-5 py-4 flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)' }}
          >
            <ShieldCheck className="h-4 w-4" style={{ color: 'var(--ink)' }} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--muted-ink)' }}>
              Verification
            </p>
            <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {user.isVerified ? 'OTP Verified' : 'Pending OTP'}
            </p>
          </div>
        </div>

        <div
          className="wf-card px-5 py-4 flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ background: 'var(--surface-elevated)', border: '1px solid var(--border)' }}
          >
            <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--muted-ink)' }}>
              Access Level
            </p>
            <p className="text-sm font-semibold capitalize" style={{ color: 'var(--ink)' }}>
              {user.role.toLowerCase()}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Main Cards */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Details */}
        <motion.section
          {...fadeUp(0.22)}
          className="wf-card p-6 transition-shadow duration-300 hover:shadow-sm"
        >
          <h2
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--muted-ink)' }}
          >
            Profile Details
          </h2>

          <dl className="mt-5 space-y-4 text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <div
              className="flex items-center justify-between gap-4 pb-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <dt className="inline-flex items-center gap-2" style={{ color: 'var(--muted-ink)' }}>
                <UserIcon className="h-4 w-4" />
                <span>Full name</span>
              </dt>
              <dd className="font-medium truncate" style={{ color: 'var(--ink)' }}>
                {user.fullName}
              </dd>
            </div>

            <div
              className="flex items-center justify-between gap-4 pb-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <dt className="inline-flex items-center gap-2 shrink-0" style={{ color: 'var(--muted-ink)' }}>
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </dt>
              <dd className="flex items-center gap-2 min-w-0">
                <span className="font-medium truncate" style={{ color: 'var(--ink)' }}>
                  {user.email}
                </span>
                <motion.button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email"
                  whileTap={{ scale: 0.85 }}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg cursor-pointer transition-colors"
                  style={{
                    background: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    color: copied ? '#10b981' : 'var(--muted-ink)',
                  }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="check"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy"
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </dd>
            </div>

            <div
              className="flex items-center justify-between gap-4 pb-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <dt className="inline-flex items-center gap-2" style={{ color: 'var(--muted-ink)' }}>
                <ShieldCheck className="h-4 w-4" />
                <span>Role</span>
              </dt>
              <dd className="font-medium" style={{ color: 'var(--ink)' }}>
                {user.role}
              </dd>
            </div>

            <div
              className="flex items-center justify-between gap-4 pb-3"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              <dt className="inline-flex items-center gap-2" style={{ color: 'var(--muted-ink)' }}>
                <Calendar className="h-4 w-4" />
                <span>Member since</span>
              </dt>
              <dd className="font-medium" style={{ color: 'var(--ink)' }}>
                {user.memberSince}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4">
              <dt className="inline-flex items-center gap-2" style={{ color: 'var(--muted-ink)' }}>
                <Clock className="h-4 w-4" />
                <span>Last login</span>
              </dt>
              <dd className="font-medium" style={{ color: 'var(--ink)' }}>
                {user.lastLogin}
              </dd>
            </div>
          </dl>
        </motion.section>

        {/* Recent Account Activity Timeline */}
        <motion.section
          {...fadeUp(0.3)}
          className="wf-card p-6 transition-shadow duration-300 hover:shadow-sm"
        >
          <h2
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--muted-ink)' }}
          >
            Recent Account Activity
          </h2>

          <ul className="mt-5 space-y-5 relative">
            {/* Vertical connector line */}
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-2 bottom-2 w-px"
              style={{ background: 'var(--border)' }}
            />

            {activityItems.map((item, idx) => (
              <motion.li
                key={item.title}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.35 + idx * 0.08, ease: EASE }}
                className="relative pl-7"
              >
                <span
                  className="absolute left-0 top-1.5 flex h-[15px] w-[15px] items-center justify-center rounded-full"
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  {item.status === 'active' ? (
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  ) : item.status === 'done' ? (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: 'var(--accent-gold)' }}
                    />
                  ) : (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: 'var(--muted-ink)', opacity: 0.5 }}
                    />
                  )}
                </span>

                <p
                  className="text-sm font-medium leading-snug"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--ink)' }}
                >
                  {item.title}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted-ink)' }}
                >
                  {item.time}
                </p>
              </motion.li>
            ))}
          </ul>
        </motion.section>
      </div>
    </main>
  );
}