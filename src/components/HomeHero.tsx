'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, KeyRound, MailCheck, ShieldCheck } from 'lucide-react';
import { WinkfoldAvatar } from '@/components/WinkfoldAvatar';

const EASE = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18, filter: 'blur(6px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 0.65, delay, ease: EASE },
});

export function HomeHero() {
  return (
    <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-[18vh] text-center">
      {/* Subtle status pill */}
      <motion.div {...fadeUp(0.02)} className="mb-6">
        <span className="wf-chip">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--accent-gold)' }}
          />
          <span>HTTP-only JWT &middot; 6-digit OTP</span>
        </span>
      </motion.div>

      {/* Headline with interactive floating avatar */}
      <motion.h1
        {...fadeUp(0.1)}
        className="max-w-3xl font-bold leading-[1.03]"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.35rem, 5.6vw, 4.6rem)',
          letterSpacing: '-0.052em',
          color: 'var(--ink)',
        }}
      >
        Simple, secure{' '}
        <motion.span
          className="inline-flex items-center justify-center align-middle mx-1 cursor-grab active:cursor-grabbing"
          style={{ filter: 'var(--piece-shadow)' }}
          initial={{ scale: 0.7, rotate: -14, opacity: 0 }}
          animate={{
            scale: 1,
            opacity: 1,
            rotate: [-6, -2, -6],
            y: [0, -5, 0],
          }}
          transition={{
            scale: { type: 'spring', stiffness: 260, damping: 18, delay: 0.2 },
            opacity: { duration: 0.4, delay: 0.2 },
            rotate: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          }}
          whileHover={{
            scale: 1.14,
            rotate: 6,
            transition: { type: 'spring', stiffness: 380, damping: 15 },
          }}
          whileTap={{ scale: 0.92, rotate: -10 }}
        >
          <WinkfoldAvatar name="winkfold-hero" size={66} />
        </motion.span>{' '}
        auth from signup to dashboard.
      </motion.h1>

      {/* Subtitle in Geist */}
      <motion.p
        {...fadeUp(0.18)}
        className="mt-5 max-w-lg text-[0.975rem] leading-relaxed"
        style={{
          fontFamily: 'var(--font-sans)',
          color: 'var(--muted-ink)',
          letterSpacing: '-0.014em',
        }}
      >
        Register with email verification, reset forgotten passwords safely, and land on your
        personalized dashboard with hardened cookie sessions.
      </motion.p>

      {/* Action buttons */}
      <motion.div
        {...fadeUp(0.26)}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <Link href="/register" className="wf-pill-primary group">
          <span>Get started</span>
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
        <Link href="/login" className="wf-pill-secondary">
          <span>Sign in</span>
        </Link>
      </motion.div>

      {/* Minimal feature chips */}
      <motion.div
        {...fadeUp(0.36)}
        className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
      >
        <span className="wf-chip">
          <MailCheck className="h-3.5 w-3.5" style={{ color: 'var(--ink)' }} />
          <span>OTP Verify</span>
        </span>
        <span className="wf-chip">
          <KeyRound className="h-3.5 w-3.5" style={{ color: 'var(--ink)' }} />
          <span>Safe Reset</span>
        </span>
        <span className="wf-chip">
          <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--ink)' }} />
          <span>Bcrypt + JWT</span>
        </span>
      </motion.div>
    </main>
  );
}